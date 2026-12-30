import { describe, expect, it } from 'vitest'
import { clickMapMech, createMapMech, grantMapBonus, hitMapMech, K_COUNCIL, K_DIPLO, K_FACTORY, K_ROCKET, K_SCOOT, K_WHISTLE, mechBonus } from '../src/game/map-mech'
import { stepWorld } from '../src/game/step'
import { worldToScreen } from '../src/game/camera'
import { syncMapMech } from '../src/game/map-mech-seed'
import { stepMapMech } from '../src/game/map-mech-step'
import { SAVE_VERSION_V8, decodeSaveV8, encodeSaveV8 } from '../src/game/save-v8'
import { emptySave } from '../src/game/state'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { map2Water } from '../src/game/water-mask'

function kinds(level: number, autoBps = 0): number[] {
  const m = createMapMech()
  syncMapMech(m, level, autoBps)
  const out = []
  for (let i = 0; i < m.n; i++) out.push(m.kind[i])
  return out
}

describe('map mechanics', () => {
  it('caps the click bonus and leaves rolling clicks alone', () => {
    expect(mechBonus(1)).toBe(1)
    expect(mechBonus(20)).toBe(4)
    expect(mechBonus(80)).toBe(8)
    const save = emptySave(true)
    save.hasRun = true
    const clicks = save.run.clicks
    grantMapBonus(save, 3, 1000)
    expect(save.run.total).toBe(3)
    expect(save.run.levelEarned).toBe(3)
    expect(save.meta.lifetime).toBe(3)
    expect(save.run.clicks).toBe(clicks)
  })

  it('seeds one mechanic and one futile opposition on each later map', () => {
    expect(kinds(1)).toEqual([])
    expect(kinds(2)).toContain(K_SCOOT)
    expect(kinds(2)).toContain(K_WHISTLE)
    expect(kinds(4)).toContain(K_SCOOT)
    expect(kinds(5)).toContain(K_FACTORY)
    expect(kinds(5)).toContain(K_DIPLO)
    expect(kinds(6, 200)).toContain(K_FACTORY)
    expect(kinds(7)).toContain(K_ROCKET)
    expect(kinds(8)).toContain(K_ROCKET)
    expect(kinds(9)).toContain(K_COUNCIL)
    expect(kinds(10)).toContain(K_COUNCIL)
  })

  it('grows factories on land as auto production rises', () => {
    const low = kinds(5, 0).filter((k) => k === K_FACTORY).length
    const high = kinds(5, 900).filter((k) => k === K_FACTORY).length
    expect(low).toBe(1)
    expect(high).toBeGreaterThan(low)
    const m = createMapMech()
    syncMapMech(m, 6, 900)
    for (let i = 0; i < m.n; i++) {
      if (m.kind[i] !== K_FACTORY) continue
      expect(map2Water(m.x[i], m.y[i])).toBe(false)
    }
  })

  it('treats police, diplomats, and rockets as zero damage', () => {
    const m = createMapMech()
    syncMapMech(m, 2, 0)
    const whistle = [...m.kind].indexOf(K_WHISTLE)
    expect(clickMapMech(m, whistle)).toBe(0)
    expect(m.cue).toBe(1)
    syncMapMech(m, 5, 0)
    const diplo = [...m.kind].indexOf(K_DIPLO)
    expect(clickMapMech(m, diplo)).toBe(0)
    expect(m.cue).toBe(2)
    syncMapMech(m, 8, 0)
    const rocket = [...m.kind].indexOf(K_ROCKET)
    expect(clickMapMech(m, rocket)).toBe(0)
    expect(m.cue).toBe(1)
  })

  it('lets a council ship surrender into a small bonus', () => {
    const m = createMapMech()
    syncMapMech(m, 9, 0)
    expect(clickMapMech(m, 0)).toBe(1)
    expect(m.cue).toBe(3)
    expect(m.life[0]).toBeGreaterThan(0)
    expect(clickMapMech(m, 0)).toBe(0)
  })

  it('assembles the dyson baguette from level 8 progress', () => {
    const m = createMapMech()
    const w = createWorld(false, true)
    resetWorld(w, 8)
    stepMapMech(m, w, 0, 0, 0.016)
    expect(m.dyson).toBe(0)
    stepMapMech(m, w, 0, 22000000, 0.016)
    expect(m.dyson).toBeGreaterThan(0.4)
    expect(m.dyson).toBeLessThanOrEqual(1)
  })

  it('skips a cooled scooter so the click can reach the world target', () => {
    const m = createMapMech()
    const w = createWorld(true, true)
    resetWorld(w, 2)
    syncMapMech(m, 2, 0)
    const scoot = [...m.kind].indexOf(K_SCOOT)
    m.cool[scoot] = 0
    const p = worldToScreen(w, m.x[scoot], m.y[scoot], 390, 700)
    expect(hitMapMech(m, w, p.x, p.y, 390, 700, true)).toBe(scoot)
    m.cool[scoot] = 1.1
    expect(hitMapMech(m, w, p.x, p.y, 390, 700, true)).toBe(-1)
    expect(hitMapMech(m, w, p.x, p.y, 390, 700)).toBe(scoot)
  })

  it('keeps opposition hit radius at sprite size on phones', () => {
    const m = createMapMech()
    const w = createWorld(true, true)
    resetWorld(w, 2)
    syncMapMech(m, 2, 0)
    const whistle = [...m.kind].indexOf(K_WHISTLE)
    const scoot = [...m.kind].indexOf(K_SCOOT)
    m.cool[scoot] = 0
    const wp = worldToScreen(w, m.x[whistle], m.y[whistle], 390, 700)
    const sp = worldToScreen(w, m.x[scoot], m.y[scoot], 390, 700)
    expect(hitMapMech(m, w, wp.x + 30, wp.y, 390, 700, true, 2)).toBe(-1)
    expect(hitMapMech(m, w, sp.x + 30, sp.y, 390, 700, true, 1)).toBe(scoot)
  })

  it('throttles idle enemy popups to about one every 3 seconds', () => {
    const w = createWorld(true, true)
    resetWorld(w, 4)
    const cues: { x: number; y: number; word: number }[] = []
    let shown = 0
    for (let t = 0; t < 15; t += 0.05) {
      stepWorld(w, 0.05, cues)
      if (cues.length) shown++
    }
    expect(shown).toBeGreaterThan(0)
    expect(shown).toBeLessThanOrEqual(6)
  })

  it('throttles idle police and diplomat popups', () => {
    const m = createMapMech()
    const w = createWorld(true, true)
    resetWorld(w, 5)
    let cues = 0
    for (let t = 0; t < 15; t += 0.05) {
      stepMapMech(m, w, 0, 0, 0.05)
      if (m.cue) cues++
    }
    expect(cues).toBeGreaterThan(0)
    expect(cues).toBeLessThanOrEqual(6)
  })

  it('keeps version 8 saves readable after a map bonus', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.name = 'Chef'
    grantMapBonus(save, 2, 2000)
    const packed = encodeSaveV8(save)
    const loaded = decodeSaveV8(packed, true, 2000)
    expect(SAVE_VERSION_V8).toBe(8)
    expect(loaded).not.toBeNull()
    expect(loaded?.run.total).toBe(2)
    expect(loaded?.run.level).toBe(1)
  })
})
