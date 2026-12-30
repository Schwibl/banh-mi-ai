import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { damageAt } from '../src/game/combat'
import { liveCap } from '../src/game/view'
import { stepWorld } from '../src/game/step'
import { onWater } from '../src/game/land'
import { MAP1_EAST_X0, MAP1_SAND_X0, map1Peninsula, map1River } from '../src/game/map1'
import { K_HOUSE, K_UMBRELLA, ST_DEAD, ST_HIT, ST_LIVE, ST_POP, isPerson, isRoadVehicle } from '../src/game/kinds'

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
    if (w.state[i] !== ST_LIVE || w.x[i] < MAP1_EAST_X0 || w.x[i] >= MAP1_SAND_X0) continue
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
    let umbrellas = 0
    for (let i = 0; i < desk.count; i++) {
      if (desk.state[i] === ST_LIVE && desk.kind[i] === K_UMBRELLA && desk.x[i] >= MAP1_EAST_X0) umbrellas++
    }
    expect(umbrellas).toBeGreaterThanOrEqual(1)
    expect(liveEast(desk, () => true)).toBeGreaterThanOrEqual(10)
    expect(liveEast(phone, () => true)).toBeGreaterThanOrEqual(7)
    expect(liveEast(desk, () => true) * 2).toBeGreaterThanOrEqual(desk.live - 1)
    expect(liveEast(phone, () => true) * 2).toBeGreaterThanOrEqual(phone.live - 1)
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
    expect(map1River(7600, 1800)).toBe(true)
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
      if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
      live++
      if (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) east++
    }
    expect(live).toBeGreaterThan(10)
    expect(east).toBeGreaterThanOrEqual(10)
    expect(east * 2).toBeGreaterThanOrEqual(live - 1)
  })

  it('spreads single L4 respawns across both banks', () => {
    const w = boot(false, 1440, 900)
    let eastHits = 0
    for (let n = 0; n < 25; n++) {
      let target = -1
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] !== ST_LIVE) continue
        target = i
        break
      }
      expect(target).toBeGreaterThanOrEqual(0)
      while (w.hp[target] > 0 && (w.state[target] === ST_LIVE || w.state[target] === ST_HIT)) {
        if (w.state[target] === ST_HIT) w.state[target] = ST_LIVE
        damageAt(w, target, 1)
      }
      replenish(w, false)
      let east = 0
      let live = 0
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] !== ST_LIVE) continue
        live++
        if (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) east++
      }
      if (east >= 10 && east * 2 >= live - 1) eastHits++
      expect(live).toBeGreaterThan(10)
    }
    expect(eastHits).toBeGreaterThanOrEqual(20)
  })

  it('restores the east bank share after east targets are cleared', () => {
    for (const mobile of [false, true]) {
      const w = boot(mobile, mobile ? 364 : 1440, mobile ? 426 : 900)
      const floor = mobile ? 7 : 10
      for (let n = 0; n < 36; n++) {
        let target = -1
        for (let i = 0; i < w.count; i++) {
          if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
          if (w.x[i] < MAP1_EAST_X0 || w.x[i] >= MAP1_SAND_X0) continue
          target = i
          break
        }
        if (target < 0) break
        while (w.hp[target] > 0 && (w.state[target] === ST_LIVE || w.state[target] === ST_HIT)) {
          if (w.state[target] === ST_HIT) w.state[target] = ST_LIVE
          damageAt(w, target, 1)
        }
        replenish(w, true)
        for (let t = 0; t < 10; t++) stepWorld(w, 0.05, [])
        replenish(w, true)
      }
      let east = 0
      let live = 0
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
        live++
        if (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) east++
      }
      expect(live).toBeGreaterThanOrEqual(mobile ? 14 : 22)
      expect(east).toBeGreaterThanOrEqual(floor)
      expect(east * 2).toBeGreaterThanOrEqual(live - 1)
    }
  })

  it('keeps about half of phone L4 live targets on the east bank', () => {
    const w = boot(true, 364, 426)
    let east = 0
    let live = 0
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE) continue
      live++
      if (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) east++
    }
    expect(live).toBeGreaterThanOrEqual(14)
    expect(live).toBeLessThanOrEqual(18)
    expect(east).toBeGreaterThanOrEqual(7)
    expect(east * 2).toBeGreaterThanOrEqual(live - 1)
  })
})
