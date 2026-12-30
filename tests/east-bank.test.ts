import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { damageAt } from '../src/game/combat'
import { liveCap } from '../src/game/view'
import { onWater } from '../src/game/land'
import { MAP1_EAST_X0, MAP1_SAND_X0, MAP1_SEA_X0, map1Peninsula, map1River } from '../src/game/map1'
import { K_HOUSE, K_UMBRELLA, ST_DEAD, ST_LIVE, ST_POP, isPerson, isRoadVehicle } from '../src/game/kinds'

function boot(mobile: boolean, cssW: number, cssH: number) {
  const w = createWorld(mobile, true)
  resetWorld(w, 4)
  applyCam(w, 4, 0, cssW, cssH)
  replenish(w, true)
  return w
}

function liveEast(w: ReturnType<typeof boot>, pred: (kind: number) => boolean): number {
  let n = 0
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE || w.x[i] < MAP1_EAST_X0) continue
    if (pred(w.kind[i])) n++
  }
  return n
}

describe('east bank targets', () => {
  it('keeps east bank houses, people, and vehicles live within the L4 cap', () => {
    const desk = boot(false, 1440, 900)
    const phone = boot(true, 364, 426)
    expect(desk.live).toBeLessThanOrEqual(liveCap(desk))
    expect(phone.live).toBeLessThanOrEqual(liveCap(phone))
    expect(liveCap(desk)).toBeLessThanOrEqual(30)
    expect(liveCap(phone)).toBeGreaterThanOrEqual(14)
    expect(liveCap(phone)).toBeLessThanOrEqual(18)
    expect(liveEast(desk, (kind) => kind === K_HOUSE)).toBeGreaterThanOrEqual(4)
    expect(liveEast(desk, isPerson)).toBeGreaterThanOrEqual(3)
    expect(liveEast(desk, isRoadVehicle)).toBeGreaterThanOrEqual(2)
    expect(liveEast(phone, (kind) => kind === K_HOUSE)).toBeGreaterThanOrEqual(2)
    expect(liveEast(phone, isPerson)).toBeGreaterThanOrEqual(1)
    expect(liveEast(phone, isRoadVehicle)).toBeGreaterThanOrEqual(1)
    expect(liveEast(desk, (kind) => kind === K_UMBRELLA)).toBeGreaterThanOrEqual(1)
  })

  it('lets an east bank house take damage and leave a remain', () => {
    const w = boot(false, 1440, 900)
    let target = -1
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_LIVE && w.kind[i] === K_HOUSE && w.x[i] >= MAP1_EAST_X0) {
        target = i
        break
      }
    }
    expect(target).toBeGreaterThanOrEqual(0)
    const hp = w.hp[target]
    damageAt(w, target, 1)
    expect(w.hp[target]).toBeLessThan(hp)
    while (w.hp[target] > 0) damageAt(w, target, 1)
    expect(w.state[target] === ST_POP || w.state[target] === ST_DEAD).toBe(true)
  })

  it('treats east city and sand as land and the sea as water', () => {
    expect(map1River(5600, 1800)).toBe(false)
    expect(map1River(MAP1_SAND_X0 + 40, 1800)).toBe(false)
    expect(map1River(MAP1_SEA_X0 + 40, 1800)).toBe(true)
    expect(map1River(4410, 1968)).toBe(false)
    expect(map1Peninsula(6400, 640)).toBe(true)
    expect(onWater(1, 1, 6400, 640)).toBe(true)
    expect(map1River(6200, -200)).toBe(true)
    expect(map1River(7000, -800)).toBe(true)
    expect(onWater(1, 1, 7000, 1200)).toBe(true)
    expect(onWater(1, 1, 6840, 3500)).toBe(true)
    expect(map1River(3400, 1800)).toBe(false)
  })

  it('respawns L4 targets across both banks', () => {
    const w = boot(false, 1440, 900)
    for (let n = 0; n < 18; n++) {
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] !== ST_LIVE) continue
        damageAt(w, i, 99)
        break
      }
      replenish(w, true)
    }
    let east = 0
    let live = 0
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE) continue
      live++
      if (w.x[i] >= MAP1_EAST_X0) east++
    }
    expect(live).toBeGreaterThan(10)
    expect(east).toBeGreaterThanOrEqual(4)
  })
})
