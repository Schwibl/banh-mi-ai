import { describe, expect, it } from 'vitest'
import { applyClick } from '../src/game/actions'
import { applyCam, worldToScreen } from '../src/game/camera'
import { damageAt } from '../src/game/combat'
import { isFood } from '../src/game/kinds'
import { hitWorld } from '../src/game/hit'
import { replenish } from '../src/game/replenish'
import { resetWorld } from '../src/game/spawn'
import { emptySave } from '../src/game/state'
import { ST_LIVE, ST_POP } from '../src/game/kinds'
import { createWorld } from '../src/game/world'

function boot() {
  const w = createWorld(false, true)
  resetWorld(w, 1)
  applyCam(w, 1, 0, 1200, 720)
  replenish(w, true)
  return w
}

describe('popping click feel', () => {
  it('counts a click on food that is still popping in', () => {
    const save = emptySave(true)
    save.hasRun = true
    const w = boot()
    let idx = -1
    for (let i = 0; i < w.count; i++) {
      if (isFood(w.kind[i]) && w.state[i] === ST_LIVE) {
        w.cool[i] = 0.42
        idx = i
        break
      }
    }
    expect(idx).toBeGreaterThanOrEqual(0)
    const p = worldToScreen(w, w.x[idx], w.y[idx], 1200, 720)
    const hitIdx = hitWorld(w, p.x, p.y, 1200, 720)
    expect(hitIdx).toBeGreaterThanOrEqual(0)
    const hit = damageAt(w, hitIdx, 1)
    expect(hit.hit).toBe(true)
    applyClick(save, 100, 0, hit.points, hit.baked, () => 1)
    expect(save.run.clicks).toBe(1)
    expect(save.run.total).toBeGreaterThan(0)
  })

  it('counts a click on a popping target by hitting it or a nearby live target', () => {
    const save = emptySave(true)
    save.hasRun = true
    const w = boot()
    let idx = -1
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_LIVE) {
        idx = i
        break
      }
    }
    expect(idx).toBeGreaterThanOrEqual(0)
    while (w.hp[idx] > 0) damageAt(w, idx, 1)
    expect(w.state[idx]).toBe(ST_POP)
    replenish(w, true)
    const p = worldToScreen(w, w.x[idx], w.y[idx], 1200, 720)
    const hitIdx = hitWorld(w, p.x, p.y, 1200, 720)
    expect(hitIdx).toBeGreaterThanOrEqual(0)
    const hit = damageAt(w, hitIdx, 1)
    expect(hit.hit).toBe(true)
    applyClick(save, 200, 0, hit.points, hit.baked, () => 1)
    expect(save.run.clicks).toBe(1)
    expect(save.run.levelEarned).toBeGreaterThan(0)
  })

  it('still awards nothing for an empty background click', () => {
    const save = emptySave(true)
    save.hasRun = true
    const w = boot()
    const hitIdx = hitWorld(w, 4, 4, 1200, 720)
    expect(hitIdx < 0).toBe(true)
    expect(save.run.clicks).toBe(0)
    expect(save.run.total).toBe(0)
  })
})
