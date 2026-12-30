import { applyCam } from '../src/game/camera'
import { ST_HIT, ST_LIVE, ST_POP } from '../src/game/kinds'
import { mapOf } from '../src/game/maps'
import { replenish } from '../src/game/replenish'
import { resetWorld, revealLevel } from '../src/game/spawn'
import { createWorld } from '../src/game/world'

export function mulberry(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pickAim(w: ReturnType<typeof createWorld>, preferPop: boolean): number {
  let live = -1
  let pop = -1
  for (let i = 0; i < w.count; i++) {
    const st = w.state[i]
    if (st === ST_POP && pop < 0) pop = i
    if ((st === ST_LIVE || st === ST_HIT) && live < 0) live = i
  }
  if (preferPop && pop >= 0) return pop
  return live >= 0 ? live : pop
}

export function syncWorld(w: ReturnType<typeof createWorld>, level: number, cssW: number, cssH: number): void {
  if (mapOf(level) !== w.mapId) {
    resetWorld(w, level)
    applyCam(w, level, 0, cssW, cssH)
    replenish(w, true)
    return
  }
  revealLevel(w, level)
  applyCam(w, level, 0, cssW, cssH)
  replenish(w, true)
}
