import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { damageAt } from '../src/game/combat'
import { applyCam } from '../src/game/camera'
import { ST_DEAD, ST_LIVE } from '../src/game/kinds'

describe('per entity destruction', () => {
  it('turns a clicked live target into persistent aftermath', () => {
    const w = createWorld(false, true)
    resetWorld(w, 1)
    applyCam(w, 1, 0)
    let i = -1
    for (let n = 0; n < w.count; n++) if (w.state[n] === ST_LIVE) { i = n; break }
    expect(i).toBeGreaterThanOrEqual(0)
    while (w.hp[i] > 0) damageAt(w, i, 1)
    expect(w.state[i] === 2 || w.state[i] === ST_DEAD).toBe(true)
    expect(w.baked).toBeGreaterThan(0)
  })
})
