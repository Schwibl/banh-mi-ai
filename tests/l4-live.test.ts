import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { damageAt } from '../src/game/combat'
import { stepWorld } from '../src/game/step'
import { ST_HIT, ST_LIVE } from '../src/game/kinds'

function boot(mobile: boolean, cssW: number, cssH: number) {
  const w = createWorld(mobile, true)
  resetWorld(w, 4)
  applyCam(w, 4, 0, cssW, cssH)
  replenish(w, true)
  return w
}

describe('L4 live lifetimes', () => {
  it('keeps untouched L4 targets live while other targets are hit', () => {
    for (const mobile of [false, true]) {
      const w = boot(mobile, mobile ? 390 : 1440, mobile ? 844 : 900)
      let vanished = 0
      let minLive = w.live
      const cues: { x: number; y: number; word: number }[] = []
      for (let sec = 0; sec < 180; sec++) {
        const before = new Set<number>()
        for (let i = 0; i < w.count; i++) {
          if (w.state[i] === ST_LIVE || w.state[i] === ST_HIT) before.add(w.id[i])
        }
        let killed = -1
        for (let i = 0; i < w.count; i++) {
          if (w.state[i] !== ST_LIVE) continue
          killed = w.id[i]
          while (w.hp[i] > 0 && (w.state[i] === ST_LIVE || w.state[i] === ST_HIT)) {
            if (w.state[i] === ST_HIT) w.state[i] = ST_LIVE
            damageAt(w, i, 1)
          }
          break
        }
        for (let t = 0; t < 20; t++) {
          stepWorld(w, 0.05, cues)
          replenish(w, true)
          let live = 0
          for (let i = 0; i < w.count; i++) if (w.state[i] === ST_LIVE || w.state[i] === ST_HIT) live++
          minLive = Math.min(minLive, live)
        }
        const after = new Set<number>()
        for (let i = 0; i < w.count; i++) {
          if (w.state[i] === ST_LIVE || w.state[i] === ST_HIT) after.add(w.id[i])
        }
        for (const id of before) if (id !== killed && !after.has(id)) vanished++
      }
      expect(vanished, mobile ? 'phone vanish' : 'desk vanish').toBeLessThanOrEqual(14)
      expect(minLive, mobile ? 'phone live' : 'desk live').toBeGreaterThanOrEqual(mobile ? 14 : 23)
    }
  })
})
