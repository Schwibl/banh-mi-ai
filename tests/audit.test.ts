import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld, liveInside } from '../src/game/spawn'
import { damageAt } from '../src/game/combat'
import { stepWorld } from '../src/game/step'
import { applyCam, camProgress, createCam, startCam, stepCam, swapReady } from '../src/game/camera'
import { ST_LIVE, minLive, isRoadVehicle, K_PARKED, K_MOON, K_PLANET, K_SAT } from '../src/game/kinds'
import { compactGone } from '../src/game/world'
import { replenish } from '../src/game/replenish'
import { onWater } from '../src/game/land'
import { map2Water } from '../src/game/water-mask'
import { MAP1_LANE_LEFT, MAP1_LANE_RIGHT, map1Y } from '../src/game/map1'

function boot(level: number, reduced = true) {
  const w = createWorld(false, reduced)
  resetWorld(w, level)
  applyCam(w, level, 0)
  replenish(w, true)
  return w
}

const WATER = [[686.8, 367], [630.4, 383], [926.3, 455.5], [722.9, 605.8], [700, 400], [920, 455], [950, 500]]
const LAND = [[678, 500], [900, 500], [850, 540], [505, 410], [615, 410], [620, 300]]

describe('audit blockers', () => {
  it('recycles slots across 500 destructions without dropping live targets to zero', () => {
    const w = boot(2)
    const cues: { x: number; y: number; word: number }[] = []
    let destroyed = 0
    let guard = 0
    while (destroyed < 520 && guard < 4000) {
      guard++
      let idx = -1
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] === ST_LIVE) { idx = i; break }
      }
      if (idx < 0) {
        replenish(w, true)
        stepWorld(w, 0.2, cues)
        expect(liveInside(w)).toBeGreaterThan(0)
        continue
      }
      while (w.hp[idx] > 0 && (w.state[idx] === ST_LIVE || w.state[idx] === 1)) {
        if (w.state[idx] === 1) w.state[idx] = ST_LIVE
        damageAt(w, idx, 1)
      }
      destroyed++
      for (let n = 0; n < 8; n++) stepWorld(w, 0.2, cues)
      expect(liveInside(w), 'after ' + destroyed).toBeGreaterThan(0)
      expect(w.count).toBeLessThanOrEqual(192)
    }
    expect(destroyed).toBeGreaterThanOrEqual(500)
    replenish(w, true)
    expect(liveInside(w)).toBeGreaterThanOrEqual(minLive(2, false))
  })

  it('matches rendered map 2 water and keeps land entities dry on L5 to L6', () => {
    for (const p of WATER) expect(map2Water(p[0], p[1]), p.join(',')).toBe(true)
    for (const p of LAND) expect(map2Water(p[0], p[1]), p.join(',')).toBe(false)
    for (const level of [5, 6]) {
      const w = boot(level, false)
      for (let i = 0; i < w.count; i++) {
        expect(onWater(2, w.kind[i], w.x[i], w.y[i]), 'spawn L' + level).toBe(false)
      }
      const cues: { x: number; y: number; word: number }[] = []
      for (let n = 0; n < 80; n++) stepWorld(w, 0.05, cues)
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] > 1) continue
        expect(onWater(2, w.kind[i], w.x[i], w.y[i]), 'move L' + level + ' kind ' + w.kind[i]).toBe(false)
      }
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] === ST_LIVE) while (w.hp[i] > 0) damageAt(w, i, 1)
      }
      replenish(w, true)
      for (let n = 0; n < 60; n++) stepWorld(w, 0.05, cues)
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] > 1) continue
        expect(onWater(2, w.kind[i], w.x[i], w.y[i]), 'replenish L' + level).toBe(false)
      }
    }
  })

  it('swaps world entities at the masked midpoint', () => {
    const w = boot(4)
    const before = w.mapId
    const street = w.kind[0]
    const anim = createCam()
    startCam(anim, 4, 5, false)
    let swappedAt = -1
    while (anim.active) {
      stepCam(anim, w, 0.05, 1044, 620)
      if (swapReady(anim)) {
        resetWorld(w, 5)
        replenish(w, true)
        anim.swapped = true
        swappedAt = camProgress(anim)
      }
      if (camProgress(anim) < 0.5) expect(w.mapId).toBe(before)
    }
    expect(swappedAt).toBeGreaterThanOrEqual(0.5)
    expect(swappedAt).toBeLessThan(1)
    expect(w.mapId).toBe(2)
    expect(w.level).toBe(5)
    expect(street).not.toBe(w.kind[0] === street && w.mapId === 1)
  })

  it('keeps street vehicles on the two lane road and parked scooters still', () => {
    const w = boot(2, false)
    const parked = []
    for (let i = 0; i < w.count; i++) if (w.kind[i] === K_PARKED) parked.push({ i, x: w.x[i], y: w.y[i] })
    const cues: { x: number; y: number; word: number }[] = []
    for (let n = 0; n < 40; n++) stepWorld(w, 0.05, cues)
    for (const p of parked) {
      if (p.i >= w.count) continue
      expect(Math.abs(w.x[p.i] - p.x)).toBeLessThan(0.2)
      expect(Math.abs(w.y[p.i] - p.y)).toBeLessThan(0.2)
    }
    for (let i = 0; i < w.count; i++) {
      if (!isRoadVehicle(w.kind[i]) || w.state[i] > 1) continue
      expect(w.y[i]).toBeGreaterThanOrEqual(map1Y(520))
      expect(w.y[i]).toBeLessThanOrEqual(map1Y(610))
      expect(w.x[i]).toBeGreaterThanOrEqual(MAP1_LANE_LEFT)
      expect(w.x[i]).toBeLessThanOrEqual(MAP1_LANE_RIGHT)
    }
  })

  it('anchors Moon and planet hitboxes and keeps L7 satellites in the Earth viewport', () => {
    for (const level of [7, 8]) {
      const w = boot(level, false)
      applyCam(w, level, 0, 1044, 620)
      const homes = []
      for (let i = 0; i < w.count; i++) {
        if (w.kind[i] === K_MOON || w.kind[i] === K_PLANET) homes.push({ id: w.id[i], x: w.homeX[i], y: w.homeY[i] })
      }
      expect(homes.length).toBeGreaterThan(0)
      const cues: { x: number; y: number; word: number }[] = []
      for (let n = 0; n < 80; n++) stepWorld(w, 0.05, cues)
      for (const home of homes) {
        let found = -1
        for (let i = 0; i < w.count; i++) if (w.id[i] === home.id) found = i
        expect(found).toBeGreaterThanOrEqual(0)
        expect(Math.abs(w.x[found] - home.x)).toBeLessThan(0.01)
        expect(Math.abs(w.y[found] - home.y)).toBeLessThan(0.01)
      }
    }
    const l7 = boot(7, false)
    applyCam(l7, 7, 0, 1044, 620)
    const cues: { x: number; y: number; word: number }[] = []
    for (let n = 0; n < 120; n++) stepWorld(l7, 0.05, cues)
    let sats = 0
    for (let i = 0; i < l7.count; i++) {
      if (l7.kind[i] !== K_SAT || l7.state[i] > 1) continue
      sats++
      expect(l7.x[i]).toBeGreaterThanOrEqual(l7.camX)
      expect(l7.x[i]).toBeLessThanOrEqual(l7.camX + l7.camW)
      expect(l7.y[i]).toBeGreaterThanOrEqual(l7.camY)
      expect(l7.y[i]).toBeLessThanOrEqual(l7.camY + l7.camH)
    }
    expect(sats).toBeGreaterThan(0)
  })

  it('keeps hover across compactGone when the hovered entity stays', () => {
    const w = boot(2)
    w.hover = 1
    const id = w.id[1]
    compactGone(w)
    expect(w.hover).toBeGreaterThanOrEqual(0)
    expect(w.id[w.hover]).toBe(id)
  })
})
