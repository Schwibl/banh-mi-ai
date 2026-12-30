import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam, worldToScreen } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { stepWorld } from '../src/game/step'
import { K_CITY, K_HOUSE, ST_HIT, ST_LIVE, isPerson } from '../src/game/kinds'
import { MAP1_EAST_X0, MAP1_SAND_X0 } from '../src/game/map1'

describe('mobile L4 spacing', () => {
  it('keeps enlarged live characters apart near the bridge', () => {
    const w = createWorld(true, true)
    resetWorld(w, 4)
    applyCam(w, 4, 0, 364, 426)
    replenish(w, true)
    for (let n = 0; n < 12; n++) stepWorld(w, 0.05, [])
    const live: number[] = []
    let east = 0
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
      if (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) east++
      const kind = w.kind[i]
      if (kind === K_HOUSE || kind === K_CITY || isPerson(kind) || kind <= 9) live.push(i)
    }
    expect(east).toBeGreaterThanOrEqual(7)
    expect(live.length).toBeGreaterThan(3)
    for (let a = 0; a < live.length; a++) {
      for (let b = a + 1; b < live.length; b++) {
        const i = live[a]
        const j = live[b]
        const p = worldToScreen(w, w.x[i], w.y[i], 364, 426)
        const q = worldToScreen(w, w.x[j], w.y[j], 364, 426)
        expect(Math.hypot(p.x - q.x, p.y - q.y), w.kind[i] + ' ' + w.kind[j]).toBeGreaterThanOrEqual(34)
      }
    }
  })
})
