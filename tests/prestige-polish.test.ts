import { describe, expect, it } from 'vitest'
import { applyOffline, offlineGain, OFFLINE_CAP_MS, OFFLINE_PERK_MS } from '../src/game/offline'
import { pendingWeights, PERK_OFFLINE, PERK_RECIPES, rebootRun, WEIGHT_STEP, WEIGHT_STEP_LATE } from '../src/game/prestige'
import { quotaOf } from '../src/game/levels'
import { decodeSaveV8, encodeSaveV8 } from '../src/game/save-v8'
import { emptySave } from '../src/game/state'
import { formatPlayTime } from '../src/game/math'
import { enPrestige } from '../src/i18n/en-prestige'
import { ruPrestige } from '../src/i18n/ru-prestige'
import { pctLabel } from '../src/i18n/prestige-pct'
import { META_BYTES_V8 } from '../src/game/save-meta'
import { crc32 } from '../src/game/crc'
import { fromBase64Url, toBase64Url } from '../src/game/codec-bytes'
import { encodeSave } from '../src/game/save-codec'
import { Writer } from '../src/game/codec-bytes'

function packV8Trailer(save: ReturnType<typeof emptySave>, size: number): string {
  const inner = fromBase64Url(encodeSave(save))
  if (!inner) return ''
  const body = inner.subarray(0, inner.length - 4)
  const w = new Writer(body.length + size)
  w.bytes(body)
  const packed = w.done()
  packed[2] = 8
  const meta = new Writer(size)
  meta.f64(save.meta.lifetime)
  meta.u32(save.meta.clicks)
  meta.u32(save.meta.playMs)
  meta.u32(save.meta.goldens)
  meta.u32(save.meta.reboots)
  meta.u32(save.meta.weights)
  meta.u32(save.meta.weightsTotal)
  meta.u32(save.meta.perks)
  meta.u32(save.meta.bestRunMs)
  meta.u32(save.meta.fastestLevelMs)
  meta.f64(save.meta.lastSeen)
  meta.u8(save.meta.won)
  if (size >= 61) {
    meta.u32(save.meta.keptRecipes)
    meta.u32(save.meta.pendingWeights)
  }
  const full = new Uint8Array(packed.length + size)
  full.set(packed, 0)
  full.set(meta.done(), packed.length)
  const out = new Uint8Array(full.length + 4)
  out.set(full, 0)
  const crc = crc32(full)
  out[full.length] = crc & 255
  out[full.length + 1] = (crc >>> 8) & 255
  out[full.length + 2] = (crc >>> 16) & 255
  out[full.length + 3] = (crc >>> 24) & 255
  return toBase64Url(out)
}

describe('prestige polish', () => {
  it('spreads the offline gift across the full lunch window', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 500000
    save.meta.lastSeen = 1000
    expect(offlineGain(save, 1000 + 5 * 60 * 1000)).toBeLessThan(quotaOf(1) * 0.05)
    expect(offlineGain(save, 1000 + 5 * 60 * 1000)).toBeCloseTo(quotaOf(1) * 0.05 * (5 / 120))
    save.meta.perks = PERK_OFFLINE
    expect(offlineGain(save, 1000 + OFFLINE_CAP_MS)).toBeCloseTo(quotaOf(1) * 0.05)
    expect(offlineGain(save, 1000 + 4 * 3600000)).toBeCloseTo(quotaOf(1) * 0.10)
    expect(offlineGain(save, 1000 + 4.8 * 3600000)).toBeCloseTo(quotaOf(1) * 0.12)
    expect(offlineGain(save, 1000 + OFFLINE_PERK_MS)).toBe(quotaOf(1) * 0.12)
  })

  it('caps total offline pay on one level across short absences', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 500000
    save.meta.lastSeen = 1000
    let paid = 0
    for (let i = 0; i < 240; i++) {
      paid += applyOffline(save, 1000 + (i + 1) * 30000)
    }
    expect(paid).toBeCloseTo(quotaOf(1) * 0.05)
    expect(save.meta.offlinePaid).toBeCloseTo(quotaOf(1) * 0.05)
    expect(applyOffline(save, 1000 + 241 * 30000)).toBe(0)
    save.meta.perks = PERK_OFFLINE
    save.meta.offlinePaid = 0
    save.meta.lastSeen = 1000
    let perkPaid = 0
    for (let i = 0; i < 240; i++) {
      perkPaid += applyOffline(save, 1000 + (i + 1) * 30000)
    }
    expect(perkPaid).toBeCloseTo(quotaOf(1) * 0.05)
    save.meta.offlinePaid = 0
    save.meta.lastSeen = 1000
    perkPaid = 0
    for (let i = 0; i < 576; i++) {
      perkPaid += applyOffline(save, 1000 + (i + 1) * 30000)
    }
    expect(perkPaid).toBeCloseTo(quotaOf(1) * 0.12)
  })

  it('clamps a future lastSeen and lets later offline pay resume', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 40
    save.meta.lastSeen = 50_000_000
    expect(applyOffline(save, 10_000_000)).toBe(0)
    expect(save.meta.lastSeen).toBe(10_000_000)
    expect(applyOffline(save, 10_000_000 + 3600000)).toBeGreaterThan(0)
  })

  it('loads a 61 byte version 8 trailer and keeps the new fields on a fresh save', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.meta.lifetime = 42
    save.meta.keptRecipes = 3
    save.meta.pendingWeights = 2
    save.meta.levelPlayMs = 8800
    save.meta.offlinePaid = 12
    const old = decodeSaveV8(packV8Trailer(save, META_BYTES_V8), false, 20)
    expect(old?.meta.lifetime).toBe(42)
    expect(old?.meta.keptRecipes).toBe(3)
    expect(old?.meta.levelPlayMs).toBe(0)
    expect(old?.meta.offlinePaid).toBe(0)
    const loaded = decodeSaveV8(encodeSaveV8(save), false, 20)
    expect(loaded?.meta.levelPlayMs).toBe(8800)
    expect(loaded?.meta.offlinePaid).toBe(12)
  })

  it('does not count a win restart with no pending weights as a reboot', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.meta.won = 1
    save.meta.lifetime = 100e6
    save.meta.weightsTotal = pendingWeights(save) + 0
    save.meta.weights = save.meta.weightsTotal
    save.meta.reboots = 2
    expect(pendingWeights(save)).toBe(0)
    expect(rebootRun(save, 1)).toBe(0)
    expect(save.meta.reboots).toBe(2)
  })

  it('keeps perk copy, plurals, and play time formatting honest', () => {
    expect(enPrestige.offlineHour).toBe('{n} hour')
    expect(enPrestige.offlineMin).toBe('{n} minute')
    expect(enPrestige.perkOfflines.includes('2.5')).toBe(true)
    expect(enPrestige.perkOfflines.includes('8 hours')).toBe(true)
    expect(enPrestige.offlineBodyCap.includes('nap')).toBe(true)
    expect(enPrestige.offlineBodyCap.includes('{c}')).toBe(true)
    expect(ruPrestige.perkOfflines.includes('2,5')).toBe(true)
    expect(ruPrestige.offlineBodyCap.includes('задремали')).toBe(true)
    expect(ruPrestige.offlineBodyCap.includes('{c}')).toBe(true)
    expect(ruPrestige.offlineHoursGen).toBe('{n} часов')
    expect(ruPrestige.offlineHourGen).toBe('{n} часа')
    expect(enPrestige.weightsBonus.includes(pctLabel(WEIGHT_STEP, false))).toBe(true)
    expect(enPrestige.weightsBonus.includes(pctLabel(WEIGHT_STEP_LATE, false))).toBe(true)
    expect(ruPrestige.rebootAsk).toBe('Начать забег заново? Веса останутся.')
    expect(ruPrestige.rebootGo).toBe('Да, заново')
    expect(ruPrestige.weightsBonus.includes(pctLabel(WEIGHT_STEP, true))).toBe(true)
    expect(ruPrestige.weightsBonus.includes(pctLabel(WEIGHT_STEP_LATE, true))).toBe(true)
    expect(ruPrestige.offlineMin).toBe('{n} минуту')
    expect(ruPrestige.offlineMinsFew).toBe('{n} минуты')
    expect(ruPrestige.offlineHoursFew).toBe('{n} часа')
    expect(ruPrestige.joke4.includes('Так даже смешнее')).toBe(false)
    expect(formatPlayTime(3_661_000)).toBe('1:01:01')
    expect(formatPlayTime(125000)).toBe('02:05')
    expect(PERK_RECIPES).toBe(4)
  })
})
