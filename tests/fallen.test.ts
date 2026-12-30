import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { liveInside, resetWorld, revealLevel } from '../src/game/spawn'
import { applyCam } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { damageAt } from '../src/game/combat'
import { stepWorld } from '../src/game/step'
import { MAX_FALLEN, dropOldestFallen, fallenSlot, isFallenKind, recordFallen } from '../src/game/fallen'
import { MAX_ENT, ST_LIVE, minLive } from '../src/game/kinds'
import { mapOf } from '../src/game/maps'

function boot(level: number) {
  const w = createWorld(false, true)
  resetWorld(w, level)
  applyCam(w, level, 0)
  replenish(w, true)
  return w
}

function bakeOne(w: ReturnType<typeof createWorld>, pred: (kind: number) => boolean): number {
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE || !pred(w.kind[i])) continue
    while (w.hp[i] > 0 && (w.state[i] === ST_LIVE || w.state[i] === 1)) {
      if (w.state[i] === 1) w.state[i] = ST_LIVE
      damageAt(w, i, 1)
    }
    return i
  }
  return -1
}

describe('fallen body pool', () => {
  it('records a persistent fallen body on L2 without using clickable slots', () => {
    const w = boot(2)
    const beforeCount = w.count
    const beforeLive = liveInside(w)
    const idx = bakeOne(w, isFallenKind)
    expect(idx).toBeGreaterThanOrEqual(0)
    expect(w.fallenN).toBe(1)
    expect(isFallenKind(w.fallenKind[0])).toBe(true)
    expect(w.count).toBeLessThanOrEqual(MAX_ENT)
    expect(w.count).toBe(beforeCount)
    const cues: { x: number; y: number; word: number }[] = []
    for (let n = 0; n < 12; n++) stepWorld(w, 0.05, cues)
    expect(w.fallenN).toBe(1)
    replenish(w, true)
    expect(liveInside(w)).toBeGreaterThanOrEqual(minLive(2, false))
    expect(liveInside(w)).toBeGreaterThanOrEqual(Math.min(beforeLive, minLive(2, false)))
    expect(w.count).toBeLessThanOrEqual(MAX_ENT)
    let liveFallen = 0
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] <= 1 && isFallenKind(w.kind[i])) liveFallen++
    }
    expect(liveFallen).toBeGreaterThan(0)
  })

  it('does not record fallen bodies on Level 1', () => {
    const w = boot(1)
    recordFallen(w, 1, 500, 400, 1, 3)
    expect(w.fallenN).toBe(0)
    expect(w.count).toBeLessThanOrEqual(MAX_ENT)
  })

  it('overwrites the oldest fallen body and clears on map change', () => {
    const w = boot(2)
    const firstX = w.x[bakeOne(w, isFallenKind)]
    expect(w.fallenN).toBe(1)
    for (let n = 0; n < MAX_FALLEN + 8; n++) recordFallen(w, 1, 400 + n, 500, 1, n + 2)
    expect(w.fallenN).toBe(MAX_FALLEN)
    expect(w.fallenX[0] === firstX).toBe(false)
    expect(w.count).toBeLessThanOrEqual(MAX_ENT)
    expect(liveInside(w)).toBeGreaterThanOrEqual(minLive(2, false))
    revealLevel(w, 3)
    expect(w.fallenN).toBe(MAX_FALLEN)
    expect(mapOf(3)).toBe(mapOf(2))
    revealLevel(w, 4)
    expect(mapOf(4)).toBe(mapOf(3))
    expect(w.fallenN).toBe(MAX_FALLEN)
    resetWorld(w, 5)
    expect(mapOf(5)).not.toBe(mapOf(4))
    expect(w.fallenN).toBe(0)
  })

  it('drops the oldest fallen body and keeps the write head aligned', () => {
    const w = boot(2)
    recordFallen(w, 1, 410, 500, 1, 2)
    recordFallen(w, 1, 430, 500, 1, 3)
    recordFallen(w, 1, 450, 500, 1, 4)
    dropOldestFallen(w)
    expect(w.fallenN).toBe(2)
    expect(w.fallenHead).toBe(2)
    expect(w.fallenX[fallenSlot(w, 0)]).toBe(430)
    expect(w.fallenX[fallenSlot(w, 1)]).toBe(450)
    recordFallen(w, 1, 470, 500, 1, 5)
    expect(w.fallenN).toBe(3)
    expect(w.fallenHead).toBe(3)
    expect(w.fallenX[fallenSlot(w, 2)]).toBe(470)
  })

  it('packs the fallen ring after dropping from a full pool', () => {
    const w = boot(2)
    for (let n = 0; n < MAX_FALLEN; n++) recordFallen(w, 1, 400 + n, 500, 1, n + 2)
    expect(w.fallenN).toBe(MAX_FALLEN)
    const kept = w.fallenX[fallenSlot(w, 1)]
    dropOldestFallen(w)
    expect(w.fallenN).toBe(MAX_FALLEN - 1)
    expect(w.fallenHead).toBe(MAX_FALLEN - 1)
    expect(w.fallenX[fallenSlot(w, 0)]).toBe(kept)
    recordFallen(w, 1, 900, 500, 1, 9)
    expect(w.fallenN).toBe(MAX_FALLEN)
    expect(w.fallenX[fallenSlot(w, MAX_FALLEN - 1)]).toBe(900)
  })
})
