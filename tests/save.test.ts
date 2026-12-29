import { describe, expect, it } from 'vitest'
import { fromBase64Url } from '../src/game/codec-bytes'
import { decodeSave, encodeSave, encodedByteLength, SAVE_VERSION } from '../src/game/save-codec'
import { emptySave } from '../src/game/state'
import { grantAch } from '../src/game/achievements'
import { crc32 } from '../src/game/crc'
import { toBase64Url, Writer } from '../src/game/codec-bytes'

describe('binary save codec', () => {
  it('round trips name, language, run, achievements, and scores', () => {
    const save = emptySave(true)
    save.lang = 'ru'
    save.reduced = true
    save.name = 'Шеф Бот'
    save.achievements = grantAch(0, 'first')
    save.hasRun = true
    save.run.level = 4
    save.run.total = 1234.5
    save.run.clickPower = 7
    save.run.autoBps = 22
    save.run.clicks = 90
    save.run.elapsedMs = 45000
    save.run.peakBps = 31
    save.run.upgrades[0] = 3
    save.scores = [{ name: 'Шеф Бот', clearMs: 900000, peakBps: 50000, clicks: 800, date: 1798459200, total: 999999 }]
    save.run.peakDest = 0.42
    save.run.bakes = 12
    save.run.levelEarned = 333
    const packed = encodeSave(save)
    const loaded = decodeSave(packed, false, 1)
    expect(loaded).not.toBeNull()
    expect(loaded?.lang).toBe('ru')
    expect(loaded?.name).toBe('Шеф Бот')
    expect(loaded?.hasRun).toBe(true)
    expect(loaded?.run.level).toBe(4)
    expect(loaded?.run.total).toBeCloseTo(1234.5)
    expect(loaded?.run.upgrades[0]).toBe(3)
    expect(loaded?.scores[0].clicks).toBe(800)
    expect(loaded?.run.bakes).toBe(12)
    expect(loaded?.run.levelEarned).toBe(333)
    expect(loaded?.achievements).toBe(save.achievements)
    expect(loaded?.run.clickPower).toBe(4)
  })

  it('round trips recipes, buy mode, and golden timers', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.level = 3
    save.run.upgrades[0] = 10
    save.run.recipes = (1 << 0) | (1 << 3)
    save.run.buyMode = 2
    save.run.goldenWaitMs = 72000
    save.run.goldenLifeMs = 4000
    save.run.goldenX = 33
    save.run.goldenY = 61
    save.run.frenzyLeft = 12000
    save.run.stormLeft = 5000
    const loaded = decodeSave(encodeSave(save), false, 1)
    expect(loaded?.run.recipes).toBe(save.run.recipes)
    expect(loaded?.run.buyMode).toBe(2)
    expect(loaded?.run.goldenWaitMs).toBe(72000)
    expect(loaded?.run.goldenLifeMs).toBe(4000)
    expect(loaded?.run.goldenX).toBe(33)
    expect(loaded?.run.frenzyLeft).toBe(12000)
    expect(loaded?.run.stormLeft).toBe(5000)
    save.run.boostRoom = 42
    expect(decodeSave(encodeSave(save), false, 1)?.run.boostRoom).toBe(42)
    expect(loaded?.run.clickPower).toBe((1 + 10 * 2) * 2)
  })

  it('clears destroyed ids from older map layouts', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.level = 4
    save.run.deadIds[3] = 1
    expect(decodeSave(encodeSave(save), false, 1)?.run.deadIds[3]).toBe(1)
    const w = new Writer(1024)
    w.u8(0x42)
    w.u8(0x4D)
    w.u8(4)
    w.u8(4)
    w.utf8('Chef')
    w.u32(0)
    w.u8(0)
    w.u8(4)
    w.f64(900)
    w.f64(5)
    w.f64(3)
    w.u32(12)
    w.u32(8000)
    w.f32(9)
    w.f32(0.2)
    w.u32(4)
    w.u8(2)
    w.f64(120)
    w.u8(12)
    w.bytes(new Uint8Array(12))
    w.u8(1)
    w.u8(3)
    const body = w.done()
    const out = new Uint8Array(body.length + 4)
    out.set(body, 0)
    const crc = crc32(body)
    out[body.length] = crc & 255
    out[body.length + 1] = (crc >>> 8) & 255
    out[body.length + 2] = (crc >>> 16) & 255
    out[body.length + 3] = (crc >>> 24) & 255
    const loaded = decodeSave(toBase64Url(out), false, 1)
    expect(loaded?.run.level).toBe(4)
    expect(loaded?.run.deadIds[3]).toBe(0)
  })

  it('rejects a CRC valid payload with an out of range level', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.level = 4
    expect(decodeSave(encodeSave(save), false, 1)?.run.level).toBe(4)
    save.run.level = 99
    expect(decodeSave(encodeSave(save), false, 1)).toBeNull()
  })

  it('rejects a tampered payload', () => {
    const save = emptySave(false)
    save.name = 'Chef'
    const packed = encodeSave(save)
    expect(decodeSave(packed.slice(0, -2) + 'aa', false, 1)).toBeNull()
  })

  it('writes save version 7 and never the colliding version 5', () => {
    const save = emptySave(false)
    save.hasRun = true
    const packed = encodeSave(save)
    const raw = fromBase64Url(packed)
    expect(SAVE_VERSION).toBe(7)
    expect(raw?.[2]).toBe(7)
    expect(raw?.[2]).not.toBe(5)
  })

  it('keeps the active save compact', () => {
    const save = emptySave(false)
    save.name = 'Chef Bot'
    save.hasRun = true
    save.run.level = 8
    save.run.total = 250000
    const packed = encodeSave(save)
    expect(encodedByteLength(packed)).toBeLessThan(480)
  })
})
