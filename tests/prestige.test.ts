import { describe, expect, it } from 'vitest'
import { applyTick } from '../src/game/actions'
import { crc32 } from '../src/game/crc'
import { toBase64Url, Writer } from '../src/game/codec-bytes'
import { GOLDEN_WAIT_MIN, nextGoldenWait } from '../src/game/golden'
import { applyOffline, offlineGain } from '../src/game/offline'
import { buyPerk, canReboot, pendingWeights, PERK_AUTO, PERK_GOLDEN, PERK_HEADSTART, PERK_OFFLINE, PERK_RECIPES, PERK_STARTER, rebootRun, WEIGHT_KNEE, WEIGHT_STEP, WEIGHT_STEP_LATE, weightMult, weightsFromLifetime } from '../src/game/prestige'
import { decodeSaveV8, encodeSaveV8 } from '../src/game/save-v8'
import { encodeSave } from '../src/game/save-codec'
import { emptySave } from '../src/game/state'
import { BASE_PROD_SCALE } from '../src/game/ach-milk'
import { canAdvance } from '../src/game/progression'
import { quotaOf, targetOf } from '../src/game/levels'

function pack(w: Writer): string {
  const body = w.done()
  const out = new Uint8Array(body.length + 4)
  out.set(body, 0)
  const crc = crc32(body)
  out[body.length] = crc & 255
  out[body.length + 1] = (crc >>> 8) & 255
  out[body.length + 2] = (crc >>> 16) & 255
  out[body.length + 3] = (crc >>> 24) & 255
  return toBase64Url(out)
}

describe('prestige and offline', () => {
  it('scales first run weights into the 10 to 30 band', () => {
    expect(weightsFromLifetime(72e6)).toBe(10)
    expect(weightsFromLifetime(250e6)).toBe(18)
    expect(weightsFromLifetime(500e6)).toBe(26)
    expect(weightsFromLifetime(72e6)).toBeGreaterThanOrEqual(10)
    expect(weightsFromLifetime(72e6)).toBeLessThanOrEqual(30)
    expect(weightMult(WEIGHT_KNEE)).toBeCloseTo(1 + WEIGHT_STEP * WEIGHT_KNEE)
    expect(weightMult(20)).toBeCloseTo(1 + WEIGHT_STEP * WEIGHT_KNEE + WEIGHT_STEP_LATE * 10)
  })

  it('unlocks reboot after a win or from level 6', () => {
    const save = emptySave(true)
    expect(canReboot(save)).toBe(false)
    save.hasRun = true
    save.run.level = 6
    expect(canReboot(save)).toBe(false)
    save.meta.lifetime = 1e6
    expect(canReboot(save)).toBe(true)
    save.run.level = 3
    save.meta.won = 1
    expect(canReboot(save)).toBe(true)
  })

  it('grants weights, keeps recipes, and starts with perks', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.level = 10
    save.run.recipes = 5
    save.meta.lifetime = 100e6
    save.meta.weights = 6
    save.meta.weightsTotal = 6
    save.meta.perks = PERK_RECIPES | PERK_STARTER | PERK_HEADSTART | PERK_AUTO
    expect(pendingWeights(save)).toBe(6)
    expect(rebootRun(save, 1)).toBe(6)
    expect(save.meta.weightsTotal).toBe(12)
    expect(save.run.level).toBe(2)
    expect(save.run.total).toBe(quotaOf(1))
    expect(save.run.upgrades[0]).toBe(4)
    expect(save.run.upgrades[1]).toBe(2)
    expect(save.run.recipes).toBe(0)
    expect(save.run.keptRecipes).toBe(5)
    expect(save.meta.keptRecipes).toBe(5)
    expect(save.run.weights).toBe(12)
    expect(save.run.autoBps).toBeGreaterThan(1)
  })

  it('sells a perk for unspent weights', () => {
    const save = emptySave(true)
    save.meta.weights = 4
    save.meta.weightsTotal = 4
    expect(buyPerk(save, PERK_OFFLINE)).toBe(true)
    expect(save.meta.weights).toBe(2)
    expect(buyPerk(save, PERK_OFFLINE)).toBe(false)
  })

  it('pays half auto income offline without filling the quota or rate gate', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 100
    save.meta.lastSeen = 1000
    const gain = offlineGain(save, 1000 + 60 * 60 * 1000)
    expect(gain).toBe(quotaOf(1) * 0.05 * 0.5)
    const earned = save.run.levelEarned
    const life = save.meta.lifetime
    expect(applyOffline(save, 1000 + 60 * 60 * 1000)).toBe(gain)
    expect(save.run.total).toBe(gain)
    expect(save.meta.lifetime).toBe(life)
    expect(save.run.levelEarned).toBe(earned)
    save.run.levelEarned = quotaOf(1)
    save.run.autoBps = 0
    expect(canAdvance(save.run, 0)).toBe(false)
    expect(targetOf(1)).toBeGreaterThan(0)
  })

  it('caps offline progress at 4 hours', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 10
    save.meta.lastSeen = 1
    const gain = applyOffline(save, 1 + 10 * 60 * 60 * 1000)
    expect(gain).toBe(quotaOf(1) * 0.05)
    expect(save.meta.lifetime).toBe(0)
    expect(save.meta.offlinePaid).toBe(gain)
  })

  it('round trips version 8 meta and still loads a version 7 save', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.meta.lifetime = 123456
    save.meta.weights = 4
    save.meta.weightsTotal = 7
    save.meta.perks = PERK_AUTO
    save.meta.goldens = 3
    save.meta.won = 1
    save.meta.lastSeen = 1_767_000_000_000
    save.meta.levelPlayMs = 12345
    save.meta.offlinePaid = 18
    const loaded = decodeSaveV8(encodeSaveV8(save), false, 50)
    expect(loaded?.meta.lifetime).toBe(123456)
    expect(loaded?.meta.lastSeen).toBe(1_767_000_000_000)
    expect(loaded?.meta.weightsTotal).toBe(7)
    expect(loaded?.meta.perks).toBe(PERK_AUTO)
    expect(loaded?.meta.levelPlayMs).toBe(12345)
    expect(loaded?.meta.offlinePaid).toBe(18)
    expect(loaded?.run.weights).toBe(7)
    const legacy = decodeSaveV8(encodeSave(save), false, 80)
    expect(legacy?.hasRun).toBe(true)
    expect(legacy?.meta.weightsTotal).toBe(0)
    expect(legacy?.meta.lastSeen).toBe(80)
  })

  it('adds tick income to lifetime totals', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 10
    applyTick(save, 1000, 1000, 0)
    expect(save.meta.lifetime).toBeCloseTo(10 * BASE_PROD_SCALE)
    expect(save.meta.playMs).toBe(1000)
  })

  it('keeps recipes after a win reboot and shortens the golden wait', () => {
    const save = emptySave(true)
    save.hasRun = false
    save.meta.won = 1
    save.meta.lifetime = 100e6
    save.meta.perks = PERK_RECIPES | PERK_GOLDEN
    save.run.recipes = 5
    const real = Math.random
    Math.random = () => 0
    rebootRun(save, 1)
    Math.random = real
    expect(save.run.recipes).toBe(0)
    expect(save.meta.keptRecipes).toBe(5)
    expect(save.run.perks).toBe(PERK_RECIPES | PERK_GOLDEN)
    expect(nextGoldenWait(() => 0, save.run.perks)).toBe(Math.floor(GOLDEN_WAIT_MIN / 1.2))
    expect(save.run.goldenWaitMs).toBe(Math.floor(GOLDEN_WAIT_MIN / 1.2))
  })

  it('loads a version 2 save through the version 8 reader', () => {
    const w = new Writer(64)
    w.u8(0x42)
    w.u8(0x4D)
    w.u8(2)
    w.u8(0)
    w.utf8('Chef')
    w.u32(0)
    w.u8(0)
    const loaded = decodeSaveV8(pack(w), false, 90)
    expect(loaded?.name).toBe('Chef')
    expect(loaded?.meta.weightsTotal).toBe(0)
    expect(loaded?.meta.lastSeen).toBe(90)
  })

  it('loads a version 7 save through the version 8 reader and keeps dead ids', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.level = 4
    save.run.deadIds[3] = 1
    const loaded = decodeSaveV8(encodeSave(save), false, 70)
    expect(loaded?.run.level).toBe(4)
    expect(loaded?.run.deadIds[3]).toBe(1)
    expect(loaded?.meta.weightsTotal).toBe(0)
    expect(loaded?.meta.lastSeen).toBe(70)
  })
})
