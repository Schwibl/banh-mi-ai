import { RAD_OF, ST_DEAD, ST_GONE, ST_LIVE, ST_HIT, ST_POP } from './kinds'
import { worldToScreen } from './camera'
import { bodyScale } from '../engine/planet-scale'
import type { World } from './world'

function hitHalf(w: World, i: number, cssW: number, cssH: number): { x: number; y: number; half: number } {
  const p = worldToScreen(w, w.x[i], w.y[i], cssW, cssH)
  const rad = Math.max(22, RAD_OF[w.kind[i]] * bodyScale(w.level, w.kind[i], w.x[i], w.y[i]) * p.s + 6)
  return { x: p.x, y: p.y, half: Math.max(22, rad) }
}

function covers(sx: number, sy: number, box: { x: number; y: number; half: number }): boolean {
  return Math.abs(sx - box.x) <= box.half && Math.abs(sy - box.y) <= box.half
}

function liveState(st: number): boolean {
  return st === ST_LIVE || st === ST_HIT
}

function fallThrough(w: World, sx: number, sy: number, cssW: number, cssH: number, radius: number): number {
  let best = -1
  let bestD = 1e12
  const reach = Math.max(22, radius)
  for (let i = 0; i < w.count; i++) {
    if (!liveState(w.state[i])) continue
    const box = hitHalf(w, i, cssW, cssH)
    const dx = sx - box.x
    const dy = sy - box.y
    const d = dx * dx + dy * dy
    if (d > reach * reach && !covers(sx, sy, box)) continue
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  return best
}

export function hitWorld(w: World, sx: number, sy: number, cssW: number, cssH: number): number {
  let live = -1
  let liveD = 1e12
  let pop = -1
  let popD = 1e12
  let popHalf = 22
  let dead = false
  for (let i = 0; i < w.count; i++) {
    const st = w.state[i]
    if (st === ST_GONE) continue
    const box = hitHalf(w, i, cssW, cssH)
    if (!covers(sx, sy, box)) continue
    const dx = sx - box.x
    const dy = sy - box.y
    const d = dx * dx + dy * dy
    if (liveState(st)) {
      if (d < liveD) {
        live = i
        liveD = d
      }
      continue
    }
    if (st === ST_POP) {
      if (d < popD) {
        pop = i
        popD = d
        popHalf = box.half
      }
      continue
    }
    if (st === ST_DEAD) dead = true
  }
  if (live >= 0) return live
  if (pop >= 0) {
    const next = fallThrough(w, sx, sy, cssW, cssH, popHalf)
    return next >= 0 ? next : pop
  }
  if (dead) return -2
  return -1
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
