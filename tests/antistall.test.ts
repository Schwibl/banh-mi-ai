import { describe, expect, it } from 'vitest'
import { applyClick, applyTick, buyUpgrade } from '../src/game/actions'
import { applyCam } from '../src/game/camera'
import { damageAt } from '../src/game/combat'
import { onTable } from '../src/game/food'
import { isCivilian, isEnemy, isFood, isPerson, minLive, ST_HIT, ST_LIVE } from '../src/game/kinds'
import { mapOf } from '../src/game/maps'
import { currentRate } from '../src/game/progression'
import { replenish } from '../src/game/replenish'
import { liveInside, resetWorld, revealLevel } from '../src/game/spawn'
import { emptySave } from '../src/game/state'
import { stepWorld } from '../src/game/step'
import { UPGRADES, upgradeCost } from '../src/game/upgrades'
import { createWorld } from '../src/game/world'
import { quotaOf, targetOf } from '../src/game/levels'

function boot(level: number, mobile = false) {
  const w = createWorld(mobile, false)
  resetWorld(w, level)
  applyCam(w, level, 0)
  replenish(w, true)
  return w
}

function pickLive(w: ReturnType<typeof createWorld>): number {
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
    if (w.x[i] < w.camX || w.x[i] > w.camX + w.camW) continue
    if (w.y[i] < w.camY || w.y[i] > w.camY + w.camH) continue
    return i
  }
  return -1
}

function smash(w: ReturnType<typeof createWorld>, idx: number, power: number) {
  if (w.state[idx] === ST_HIT) w.state[idx] = ST_LIVE
  return damageAt(w, idx, power)
}

function humansOn(w: ReturnType<typeof createWorld>): number {
  let n = 0
  for (let i = 0; i < w.count; i++) {
    const kind = w.kind[i]
    if (isCivilian(kind) || isEnemy(kind) || isPerson(kind) || kind === 8 || kind === 9) n++
  }
  return n
}

function bestBuy(save: ReturnType<typeof emptySave>): number {
  let best = -1
  let score = -1
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (save.run.total < cost) continue
    const next = u.power / cost
    if (next > score) {
      score = next
      best = i
    }
  }
  return best
}

function syncWorld(w: ReturnType<typeof createWorld>, level: number): void {
  if (mapOf(level) !== w.mapId) {
    resetWorld(w, level)
    replenish(w, true)
    return
  }
  revealLevel(w, level)
  applyCam(w, level, 0)
  replenish(w, true)
}

describe('anti stall and level 1 table', () => {
  it('keeps level 1 free of humans and pops ingredients onto the table', () => {
    const w = boot(1)
    expect(humansOn(w)).toBe(0)
    let food = 0
    let popping = 0
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] > 1) continue
      if (isFood(w.kind[i])) {
        food++
        expect(onTable(w.x[i], w.y[i])).toBe(true)
        expect(w.x[i]).toBe(w.homeX[i])
        expect(w.y[i]).toBe(w.homeY[i])
        if (w.cool[i] > 0) popping++
      } else {
        expect(w.kind[i] === 10 || w.kind[i] === 11 || w.kind[i] === 12 || w.kind[i] === 13).toBe(true)
      }
    }
    expect(food).toBeGreaterThan(0)
    expect(popping).toBeGreaterThan(0)
    const cues: { x: number; y: number; word: number }[] = []
    for (let n = 0; n < 20; n++) stepWorld(w, 0.05, cues)
    expect(humansOn(w)).toBe(0)
    for (let i = 0; i < w.count; i++) {
      if (!isFood(w.kind[i]) || w.state[i] > 1) continue
      expect(onTable(w.x[i], w.y[i])).toBe(true)
      expect(Math.abs(w.x[i] - w.homeX[i])).toBeLessThan(0.01)
      expect(Math.abs(w.y[i] - w.homeY[i])).toBeLessThan(0.01)
    }
    let target = -1
    for (let i = 0; i < w.count; i++) if (isFood(w.kind[i]) && w.state[i] === ST_LIVE) target = i
    expect(target).toBeGreaterThanOrEqual(0)
    while (w.hp[target] > 0 && (w.state[target] === ST_LIVE || w.state[target] === ST_HIT)) smash(w, target, 1)
    replenish(w, true)
    let fresh = 0
    for (let i = 0; i < w.count; i++) {
      if (isFood(w.kind[i]) && w.state[i] <= 1 && w.cool[i] > 0) {
        fresh++
        expect(onTable(w.x[i], w.y[i])).toBe(true)
      }
    }
    expect(fresh).toBeGreaterThan(0)
    expect(liveInside(w)).toBeGreaterThanOrEqual(minLive(1, false))
  })

  it('holds the live clickable floor through rapid clicks on every level', () => {
    const cues: { x: number; y: number; word: number }[] = []
    for (let level = 1; level <= 10; level++) {
      const w = boot(level)
      const floor = minLive(level, false)
      expect(liveInside(w)).toBeGreaterThanOrEqual(floor)
      if (level === 1) expect(humansOn(w)).toBe(0)
      for (let n = 0; n < 80; n++) {
        let idx = pickLive(w)
        expect(idx, 'L' + level + ' click ' + n).toBeGreaterThanOrEqual(0)
        smash(w, idx, 4)
        replenish(w, true)
        stepWorld(w, 0.05, cues)
        expect(liveInside(w), 'L' + level + ' live ' + n).toBeGreaterThan(0)
        expect(liveInside(w), 'L' + level + ' floor ' + n).toBeGreaterThanOrEqual(floor)
        if (level === 1) expect(humansOn(w)).toBe(0)
      }
    }
  })

  it('advances from level 1 through level 10 without a click stall', () => {
    const save = emptySave(true)
    save.hasRun = true
    const w = boot(1)
    const cues: { x: number; y: number; word: number }[] = []
    let now = 0
    let last = 1
    let clicks = 0
    while (now < 40 * 60 * 1000) {
      now += 50
      applyTick(save, now, 50, 0)
      if (save.run.level !== last) {
        last = save.run.level
        syncWorld(w, last)
      }
      stepWorld(w, 0.05, cues)
      expect(liveInside(w)).toBeGreaterThan(0)
      expect(liveInside(w)).toBeGreaterThanOrEqual(minLive(save.run.level, false))
      if (save.run.level === 1) expect(humansOn(w)).toBe(0)
      let idx = pickLive(w)
      if (idx < 0) {
        replenish(w, true)
        idx = pickLive(w)
      }
      expect(idx).toBeGreaterThanOrEqual(0)
      const hit = smash(w, idx, save.run.clickPower)
      if (hit.hit) applyClick(save, now, 0, hit.points, hit.baked, () => 1)
      replenish(w, true)
      clicks++
      if (clicks % 8 === 0) {
        for (let n = 0; n < 6; n++) {
          const buy = bestBuy(save)
          if (buy < 0) break
          buyUpgrade(save, buy, now)
        }
      }
      if (save.run.level !== last) {
        last = save.run.level
        syncWorld(w, last)
      }
      if (save.run.level === 10 && currentRate(save.run, now) >= targetOf(10) && save.run.levelEarned >= quotaOf(10)) break
    }
    expect(save.run.level).toBe(10)
    expect(save.run.levelEarned).toBeGreaterThanOrEqual(quotaOf(10))
    expect(clicks).toBeGreaterThan(20)
  }, 20000)
})
