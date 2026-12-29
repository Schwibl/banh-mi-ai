import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { damageAt } from '../src/game/combat'
import { bodyGap, bodySpan } from '../src/game/fallen'
import { ST_LIVE } from '../src/game/kinds'

function boot(level: number, cssW: number, cssH: number, mobile: boolean) {
  const w = createWorld(mobile, true)
  resetWorld(w, level)
  applyCam(w, level, 0, cssW, cssH)
  replenish(w, true)
  return w
}

describe('respawn body gap', () => {
  it('keeps every respawn at least one sprite width from fallen bodies', () => {
    for (const level of [2, 4, 5, 7]) {
      const w = boot(level, level === 5 ? 364 : 1044, level === 5 ? 426 : 651, level === 5)
      const gap = bodySpan(w)
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] === ST_LIVE) while (w.hp[i] > 0) damageAt(w, i, 1)
      }
      const before = w.count
      replenish(w, true)
      let spawned = 0
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] !== ST_LIVE) continue
        spawned++
        expect(Math.sqrt(bodyGap(w, w.x[i], w.y[i])), 'L' + level + ' gap').toBeGreaterThanOrEqual(gap - 0.01)
      }
      expect(spawned).toBeGreaterThan(0)
      expect(w.count).toBeGreaterThanOrEqual(before)
    }
  })
})
