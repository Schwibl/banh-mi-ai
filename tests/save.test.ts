import { describe, expect, it } from 'vitest'
import { decodeSave, encodeSave, encodedByteLength } from '../src/game/save-codec'
import { emptySave } from '../src/game/state'
import { grantAch } from '../src/game/achievements'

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
    expect(loaded?.scores[0].date).toBe(1798459200)
    expect(new Date((loaded?.scores[0].date ?? 0) * 1000).getUTCFullYear()).toBe(2026)
    expect(loaded?.run.peakDest).toBeCloseTo(0.42)
    expect(loaded?.achievements).toBe(save.achievements)
  })

  it('keeps a 2026 highscore date after a round trip', () => {
    const save = emptySave(false)
    save.name = 'Chef'
    save.scores = [{ name: 'Chef', clearMs: 120000, peakBps: 900, clicks: 40, date: 1798459200, total: 12000 }]
    const loaded = decodeSave(encodeSave(save), false, 1)
    expect(loaded?.scores[0].date).toBe(1798459200)
    expect(new Date(1798459200 * 1000).toISOString().startsWith('2026-12-28')).toBe(true)
  })

  it('rejects a CRC valid payload with an out of range level', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.level = 4
    const packed = encodeSave(save)
    const loaded = decodeSave(packed, false, 1)
    expect(loaded?.run.level).toBe(4)
    save.run.level = 99
    expect(decodeSave(encodeSave(save), false, 1)).toBeNull()
  })

  it('rejects a tampered payload', () => {
    const save = emptySave(false)
    save.name = 'Chef'
    const packed = encodeSave(save)
    const broken = packed.slice(0, -2) + 'aa'
    expect(decodeSave(broken, false, 1)).toBeNull()
  })

  it('keeps the active save compact', () => {
    const save = emptySave(false)
    save.name = 'Chef Bot'
    save.hasRun = true
    save.run.level = 8
    save.run.total = 250000
    const packed = encodeSave(save)
    expect(encodedByteLength(packed)).toBeLessThan(220)
    expect(packed.length).toBeLessThan(320)
  })
})
