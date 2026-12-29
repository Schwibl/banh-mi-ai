import { describe, expect, it } from 'vitest'
import { decodeSave, encodeSave, encodedByteLength } from '../src/game/save-codec'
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
  })

  it('migrates a version 2 save without dropping highscores', () => {
    const w = new Writer(1024)
    w.u8(0x42)
    w.u8(0x4D)
    w.u8(2)
    w.u8(4)
    w.utf8('Chef')
    w.u32(1)
    w.u8(1)
    w.utf8('Chef')
    w.u32(120000)
    w.f32(900)
    w.u32(40)
    w.u32(1798459200)
    w.f64(12000)
    w.u8(8)
    w.f64(500)
    w.f64(9)
    w.f64(20)
    w.u32(30)
    w.u32(1000)
    w.f32(12)
    w.f32(0.2)
    w.u8(40)
    w.bytes(new Uint8Array(40))

    const body = w.done()
    const out = new Uint8Array(body.length + 4)
    out.set(body, 0)
    const crc = crc32(body)
    out[body.length] = crc & 255
    out[body.length + 1] = (crc >>> 8) & 255
    out[body.length + 2] = (crc >>> 16) & 255
    out[body.length + 3] = (crc >>> 24) & 255
    const loaded = decodeSave(toBase64Url(out), false, 1)
    expect(loaded).not.toBeNull()
    expect(loaded?.scores[0].name).toBe('Chef')
    expect(loaded?.run.level).toBe(4)
    expect(loaded?.run.clickPower).toBe(9)
    expect(loaded?.migrated).toBe(true)
  })

  it('loads a version 3 run and starts the level quota at zero', () => {
    const w = new Writer(1024)
    w.u8(0x42)
    w.u8(0x4D)
    w.u8(3)
    w.u8(4)
    w.utf8('Chef')
    w.u32(0)
    w.u8(0)
    w.u8(3)
    w.f64(800)
    w.f64(4)
    w.f64(6)
    w.u32(20)
    w.u32(9000)
    w.f32(12)
    w.f32(0.1)
    w.u32(8)
    w.u8(5)
    w.u8(12)
    w.bytes(new Uint8Array(12))
    w.u8(0)
    const body = w.done()
    const out = new Uint8Array(body.length + 4)
    out.set(body, 0)
    const crc = crc32(body)
    out[body.length] = crc & 255
    out[body.length + 1] = (crc >>> 8) & 255
    out[body.length + 2] = (crc >>> 16) & 255
    out[body.length + 3] = (crc >>> 24) & 255
    const loaded = decodeSave(toBase64Url(out), false, 1)
    expect(loaded).not.toBeNull()
    expect(loaded?.run.level).toBe(3)
    expect(loaded?.run.total).toBe(800)
    expect(loaded?.run.levelEarned).toBe(0)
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

  it('keeps the active save compact', () => {
    const save = emptySave(false)
    save.name = 'Chef Bot'
    save.hasRun = true
    save.run.level = 8
    save.run.total = 250000
    const packed = encodeSave(save)
    expect(encodedByteLength(packed)).toBeLessThan(420)
  })
})
