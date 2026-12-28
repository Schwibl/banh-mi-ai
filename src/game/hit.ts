import { RAD_OF, ST_DEAD, ST_GONE, ST_LIVE, ST_HIT, ST_POP } from './kinds'
import { worldToScreen } from './camera'
import type { World } from './world'

export function hitWorld(w: World, sx: number, sy: number, cssW: number, cssH: number): number {
  let best = -1
  let bestD = 1e12
  let bestLive = false
  for (let i = 0; i < w.count; i++) {
    const st = w.state[i]
    if (st === ST_GONE) continue
    const p = worldToScreen(w, w.x[i], w.y[i], cssW, cssH)
    const rad = Math.max(22, RAD_OF[w.kind[i]] * p.s + 6)
    const half = Math.max(22, rad)
    const dx = sx - p.x
    const dy = sy - p.y
    if (Math.abs(dx) > half || Math.abs(dy) > half) continue
    const d = dx * dx + dy * dy
    const live = st === ST_LIVE || st === ST_HIT || st === ST_POP
    if (live && !bestLive) {
      best = i
      bestD = d
      bestLive = true
      continue
    }
    if (live === bestLive && d < bestD) {
      best = i
      bestD = d
    }
  }
  if (best >= 0 && w.state[best] === ST_DEAD) return -2
  return best
}

export function hoverWorld(w: World, sx: number, sy: number, cssW: number, cssH: number): number {
  const i = hitWorld(w, sx, sy, cssW, cssH)
  w.hover = i >= 0 ? i : -1
  return w.hover
}

export function nearestLive(w: World, cssW: number, cssH: number): number {
  const cx = cssW / 2
  const cy = cssH / 2
  let best = -1
  let bestD = 1e12
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
    if (w.x[i] < w.camX || w.x[i] > w.camX + w.camW || w.y[i] < w.camY || w.y[i] > w.camY + w.camH) continue
    const p = worldToScreen(w, w.x[i], w.y[i], cssW, cssH)
    if (p.x < 0 || p.y < 0 || p.x > cssW || p.y > cssH) continue
    const d = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy)
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  return best
}
