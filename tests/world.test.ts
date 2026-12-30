import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld, revealLevel, liveInside } from '../src/game/spawn'
import { hitWorld } from '../src/game/hit'
import { damageAt, enemyHarmless } from '../src/game/combat'
import { stepWorld } from '../src/game/step'
import { applyCam } from '../src/game/camera'
import { applyClick } from '../src/game/actions'
import { emptySave } from '../src/game/state'
import { ST_DEAD, ST_LIVE, isEnemy } from '../src/game/kinds'
import { minLive } from '../src/game/kinds'
import { replenish } from '../src/game/replenish'
import { onWater } from '../src/game/land'

function boot(level: number) {
  const w = createWorld(false, true)
  resetWorld(w, level)
  applyCam(w, level, 0)
  replenish(w, true)
  return w
}

describe('entity click rules', () => {
  it('awards nothing for empty background clicks', () => {
    const save = emptySave(true)
    save.hasRun = true
    const w = boot(1)
    const before = save.run.total
    const idx = hitWorld(w, 4, 4, 1200, 720)
    expect(idx < 0).toBe(true)
    expect(save.run.total).toBe(before)
    expect(save.run.clicks).toBe(0)
    expect(w.baked).toBe(0)
  })

  it('damages and transforms each live entity type', () => {
    const w = boot(3)
    const seen = new Set<number>()
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE) continue
      seen.add(w.kind[i])
      let guard = 0
      while (w.state[i] === ST_LIVE || w.state[i] === 1) {
        damageAt(w, i, 1)
        if (w.state[i] === 1) w.state[i] = ST_LIVE
        guard++
        if (guard > 12) break
      }
      expect(w.state[i] === 2 || w.state[i] === ST_DEAD).toBe(true)
    }
    expect(seen.size).toBeGreaterThan(4)
  })

  it('moves traffic and animated entities over time', () => {
    const w = createWorld(false, false)
    resetWorld(w, 2)
    applyCam(w, 2, 0)
    const movers = []
    for (let i = 0; i < w.count; i++) movers.push({ i, x: w.x[i], y: w.y[i] })
    const cues: { x: number; y: number; word: number }[] = []
    for (let n = 0; n < 30; n++) stepWorld(w, 0.05, cues)
    let moved = 0
    for (const m of movers) {
      if (m.i >= w.count) continue
      if (Math.abs(w.x[m.i] - m.x) > 0.4 || Math.abs(w.y[m.i] - m.y) > 0.4) moved++
    }
    expect(moved).toBeGreaterThan(0)
  })

  it('keeps previous destruction after zooming out on the same map', () => {
    const w = boot(1)
    let target = -1
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_LIVE && w.kind[i] === 11) { target = i; break }
    }
    expect(target).toBeGreaterThanOrEqual(0)
    const id = w.id[target]
    while (w.hp[target] > 0) damageAt(w, target, 1)
    expect(w.deadIds[id]).toBe(1)
    revealLevel(w, 2)
    applyCam(w, 2, 0)
    let found = false
    for (let i = 0; i < w.count; i++) {
      if (w.id[i] === id) {
        found = true
        expect(w.state[i] === ST_DEAD || w.state[i] === 2).toBe(true)
      }
    }
    expect(found).toBe(true)
  })

  it('replenishes live targets back above the minimum', () => {
    const w = boot(1)
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_LIVE) {
        while (w.hp[i] > 0) damageAt(w, i, 1)
      }
    }
    expect(liveInside(w)).toBeLessThan(minLive(1, false))
    replenish(w, true)
    expect(liveInside(w)).toBeGreaterThanOrEqual(minLive(1, false))
  })

  it('lets enemies deal zero damage to score and production', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.total = 40
    save.run.autoBps = 8
    save.run.clickPower = 3
    const w = boot(2)
    const cues: { x: number; y: number; word: number }[] = []
    for (let n = 0; n < 40; n++) stepWorld(w, 0.1, cues)
    expect(enemyHarmless()).toBe(0)
    expect(save.run.total).toBe(40)
    expect(save.run.autoBps).toBe(8)
    expect(save.run.clickPower).toBe(3)
    let enemy = -1
    for (let i = 0; i < w.count; i++) if (isEnemy(w.kind[i]) && w.state[i] === ST_LIVE) enemy = i
    if (enemy >= 0) {
      const hit = damageAt(w, enemy, 1)
      expect(hit.hit).toBe(true)
      applyClick(save, 100, 0, hit.points, hit.baked, () => 1)
      expect(save.run.total).toBeGreaterThan(40)
    }
  })

  it('never places land entities on map 2 water', () => {
    for (const level of [5, 6]) {
      const w = boot(level)
      for (let i = 0; i < w.count; i++) {
        expect(onWater(2, w.kind[i], w.x[i], w.y[i]), 'L' + level + ' kind ' + w.kind[i]).toBe(false)
      }
    }
  })

  it('keeps land traffic off the Han River after motion', () => {
    const w = boot(4)
    const cues: { x: number; y: number; word: number }[] = []
    for (let n = 0; n < 80; n++) stepWorld(w, 0.05, cues)
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] > 1) continue
      expect(onWater(1, w.kind[i], w.x[i], w.y[i])).toBe(false)
    }
  })

  it('fits the Vietnam camera so the country stays visible on landscape', () => {
    const w = boot(5)
    applyCam(w, 5, 0, 1044, 620)
    expect(w.camW).toBeLessThan(420)
    expect(w.camH).toBeLessThan(300)
    expect(w.camX).toBeLessThan(620)
    expect(w.camY).toBeGreaterThan(400)
    expect(w.camX + w.camW).toBeGreaterThan(900)
    expect(w.camY + w.camH).toBeGreaterThan(670)
    expect(w.camX).toBeGreaterThan(560)
    expect(w.camY).toBeLessThan(450)
    const asia = boot(6)
    applyCam(asia, 6, 0, 1044, 620)
    expect(w.camW).toBeLessThan(asia.camW)
  })

  it('keeps replenished map 2 targets off the water', () => {
    for (const level of [5, 6]) {
      const w = boot(level)
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] === ST_LIVE) {
          while (w.hp[i] > 0) damageAt(w, i, 1)
        }
      }
      replenish(w, true)
      const cues: { x: number; y: number; word: number }[] = []
      for (let n = 0; n < 40; n++) stepWorld(w, 0.05, cues)
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] > 1) continue
        expect(onWater(2, w.kind[i], w.x[i], w.y[i]), 'L' + level + ' kind ' + w.kind[i]).toBe(false)
      }
    }
  })

  it('keeps live targets on the galaxy map', () => {
    const w = boot(10)
    expect(liveInside(w)).toBeGreaterThanOrEqual(minLive(10, false))
  })
})
