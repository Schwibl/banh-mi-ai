import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld, revealLevel } from '../src/game/spawn'
import { applyCam, camScale } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { camArea, camOf, isSwap, mapOf } from '../src/game/maps'
import { MAP1_RIVER_X0, MAP1_SEA_X0, MAP1_STAND_X, MAP1_STAND_Y } from '../src/game/map1'
import { K_STAND } from '../src/game/kinds'
import { damageAt } from '../src/game/combat'
import { ST_DEAD, ST_LIVE } from '../src/game/kinds'

function boot(level: number) {
  const w = createWorld(false, true)
  resetWorld(w, level)
  applyCam(w, level, 0)
  replenish(w, true)
  return w
}

function inside(level: number, x: number, y: number): boolean {
  const cam = camOf(level)
  return x >= cam.x && x <= cam.x + cam.w && y >= cam.y && y <= cam.y + cam.h
}

describe('nested map continuity', () => {
  it('keeps the same map id on every same map level step', () => {
    expect(mapOf(1)).toBe(1)
    expect(mapOf(2)).toBe(1)
    expect(mapOf(3)).toBe(1)
    expect(mapOf(4)).toBe(1)
    expect(mapOf(5)).toBe(2)
    expect(mapOf(6)).toBe(2)
    expect(mapOf(7)).toBe(3)
    expect(mapOf(8)).toBe(3)
    expect(mapOf(9)).toBe(4)
    expect(mapOf(10)).toBe(4)
    expect(isSwap(3, 4)).toBe(false)
    expect(isSwap(4, 5)).toBe(true)
  })

  it('widens the visible world by at least 2x on every same map step', () => {
    for (let level = 2; level <= 10; level++) {
      if (mapOf(level) !== mapOf(level - 1)) continue
      const prev = camOf(level - 1)
      const next = camOf(level)
      expect(next.w / prev.w, 'L' + (level - 1) + ' to L' + level + ' width').toBeGreaterThanOrEqual(2)
      const areaMin = mapOf(level) === 1 ? 2.5 : 2
      expect(camArea(level) / camArea(level - 1), 'L' + (level - 1) + ' to L' + level + ' area').toBeGreaterThanOrEqual(areaMin)
    }
  })

  it('keeps the Han River and My Khe beach inside the L4 camera', () => {
    const cam = camOf(4)
    expect(cam.x).toBeLessThan(MAP1_RIVER_X0)
    expect(cam.x + cam.w).toBeGreaterThan(MAP1_SEA_X0)
    const l4 = boot(4)
    const contain = Math.min(350 / l4.camW, 219 / l4.camH)
    expect(camScale(l4, 350, 219)).toBeCloseTo(contain)
  })

  it('keeps the stand inside the L3 and L4 views', () => {
    expect(inside(3, MAP1_STAND_X, MAP1_STAND_Y)).toBe(true)
    expect(inside(4, MAP1_STAND_X, MAP1_STAND_Y)).toBe(true)
    const l3 = boot(3)
    const l4 = boot(4)
    expect(l3.mapId).toBe(1)
    expect(l4.mapId).toBe(1)
    let stand3 = false
    let stand4 = false
    for (let i = 0; i < l3.count; i++) {
      if (l3.kind[i] === K_STAND && Math.abs(l3.homeX[i] - MAP1_STAND_X) < 2) stand3 = true
    }
    for (let i = 0; i < l4.count; i++) {
      if (l4.kind[i] === K_STAND && Math.abs(l4.homeX[i] - MAP1_STAND_X) < 2) stand4 = true
    }
    expect(stand3).toBe(true)
    expect(stand4).toBe(true)
  })

  it('keeps L3 destruction when revealing the Han River level', () => {
    const w = boot(3)
    let target = -1
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_LIVE && w.kind[i] === K_STAND) { target = i; break }
    }
    expect(target).toBeGreaterThanOrEqual(0)
    const id = w.id[target]
    while (w.hp[target] > 0) damageAt(w, target, 1)
    revealLevel(w, 4)
    applyCam(w, 4, 0)
    let found = false
    for (let i = 0; i < w.count; i++) {
      if (w.id[i] === id) {
        found = true
        expect(w.state[i] === ST_DEAD || w.state[i] === 2).toBe(true)
      }
    }
    expect(found).toBe(true)
    expect(w.mapId).toBe(1)
  })
})
