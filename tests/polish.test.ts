import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { damageAt } from '../src/game/combat'
import { stepWorld } from '../src/game/step'
import { ST_LIVE, isRoadVehicle, K_CARRIER, K_SAT } from '../src/game/kinds'
import { map2Water } from '../src/game/water-mask'
import { MAP1_LANE_TOP } from '../src/game/map1'

function boot(level: number, reduced = false) {
  const w = createWorld(false, reduced)
  resetWorld(w, level)
  applyCam(w, level, 0, 1044, 620)
  replenish(w, true)
  return w
}

describe('p3 polish', () => {
  it('keeps replenished road traffic from stacking on one spawn', () => {
    const w = boot(2)
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_LIVE) while (w.hp[i] > 0) damageAt(w, i, 1)
    }
    replenish(w, true)
    const lanes: number[][] = [[], []]
    for (let i = 0; i < w.count; i++) {
      if (!isRoadVehicle(w.kind[i]) || w.state[i] !== ST_LIVE) continue
      lanes[w.y[i] > MAP1_LANE_TOP + 40 ? 1 : 0].push(w.x[i])
    }
    for (const lane of lanes) {
      lane.sort((a, b) => a - b)
      for (let i = 1; i < lane.length; i++) expect(lane[i] - lane[i - 1]).toBeGreaterThan(40)
    }
  })

  it('separates L7 satellite orbits and keeps L6 carriers on water', () => {
    const l7 = boot(7)
    const cues: { x: number; y: number; word: number }[] = []
    for (let n = 0; n < 40; n++) stepWorld(l7, 0.05, cues)
    const sats = []
    for (let i = 0; i < l7.count; i++) {
      if (l7.kind[i] === K_SAT && l7.state[i] <= 1) sats.push(i)
    }
    expect(sats.length).toBeGreaterThan(1)
    for (let a = 0; a < sats.length; a++) {
      for (let b = a + 1; b < sats.length; b++) {
        const dx = l7.x[sats[a]] - l7.x[sats[b]]
        const dy = l7.y[sats[a]] - l7.y[sats[b]]
        expect(dx * dx + dy * dy).toBeGreaterThan(36)
      }
    }
    const l6 = boot(6)
    for (let n = 0; n < 80; n++) stepWorld(l6, 0.05, cues)
    let carriers = 0
    for (let i = 0; i < l6.count; i++) {
      if (l6.kind[i] !== K_CARRIER || l6.state[i] > 1) continue
      carriers++
      for (let dx = -24; dx <= 24; dx += 8) {
        for (let dy = -10; dy <= 10; dy += 5) {
          expect(map2Water(l6.x[i] + dx, l6.y[i] + dy), l6.x[i] + ',' + l6.y[i]).toBe(true)
        }
      }
    }
    expect(carriers).toBeGreaterThan(0)
  })
})
