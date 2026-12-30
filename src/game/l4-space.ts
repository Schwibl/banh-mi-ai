import { camScale, worldToScreen } from './camera'
import { clampLand, onWater } from './land'
import { K_BRIDGE, K_CITY, K_HOUSE, K_STAND, ST_HIT, ST_LIVE, isPerson, isRoadVehicle } from './kinds'
import { MAP1_EAST_X0, MAP1_SAND_X0 } from './map1'
import type { World } from './world'

type Body = { i: number; x: number; y: number; sx: number; sy: number; ride: boolean; east: boolean; move: boolean }

export function spaceL4(w: World): void {
  if (w.level !== 4 || !w.mobile || w.viewW < 2 || w.viewH < 2) return
  const need = 35
  const live = collect(w)
  if (!crowded(live, need)) return
  const savedX = w.x.slice(0, w.count)
  const savedY = w.y.slice(0, w.count)
  const savedHX = w.homeX.slice(0, w.count)
  const savedHY = w.homeY.slice(0, w.count)
  const east0 = eastLive(w)
  const s = camScale(w, w.viewW, w.viewH)
  for (let pass = 0; pass < 10; pass++) {
    let moved = false
    for (const body of live) {
      if (!body.move) continue
      const hit = nearest(live, body, need)
      if (!hit) continue
      if (nudge(w, live, body, hit, need, s)) moved = true
    }
    if (!moved) break
  }
  clearBridge(w, live)
  if (eastLive(w) < east0) {
    for (let i = 0; i < w.count; i++) {
      w.x[i] = savedX[i]
      w.y[i] = savedY[i]
      w.homeX[i] = savedHX[i]
      w.homeY[i] = savedHY[i]
    }
  }
}

function clearBridge(w: World, live: Body[]): void {
  const label = worldToScreen(w, 4370, 1876, w.viewW, w.viewH)
  for (const body of live) {
    if (!body.move || body.ride) continue
    if (Math.abs(body.sx - label.x) > 54 || Math.abs(body.sy - label.y) > 30) continue
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1]]
    for (const dir of dirs) {
      const spot = legal(w, body, body.x + dir[0] * 90, body.y + dir[1] * 90)
      if (!spot) continue
      if (Math.abs(spot.sx - label.x) <= 54 && Math.abs(spot.sy - label.y) <= 30) continue
      body.x = spot.x
      body.y = spot.y
      body.sx = spot.sx
      body.sy = spot.sy
      w.x[body.i] = spot.x
      w.y[body.i] = spot.y
      w.homeX[body.i] = spot.x
      w.homeY[body.i] = spot.y
      break
    }
  }
}

function collect(w: World): Body[] {
  const live: Body[] = []
  for (let i = 0; i < w.count; i++) {
    if (!liveBody(w, i)) continue
    const p = worldToScreen(w, w.x[i], w.y[i], w.viewW, w.viewH)
    live.push({
      i,
      x: w.x[i],
      y: w.y[i],
      sx: p.x,
      sy: p.y,
      ride: isRoadVehicle(w.kind[i]),
      east: w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0,
      move: w.kind[i] !== K_CITY
    })
  }
  return live
}

function crowded(live: Body[], need: number): boolean {
  for (const body of live) if (nearest(live, body, need)) return true
  return false
}

function nearest(live: Body[], body: Body, need: number): Body | null {
  let best: Body | null = null
  let bestD = need
  for (const other of live) {
    if (other.i === body.i) continue
    const d = Math.hypot(other.sx - body.sx, other.sy - body.sy)
    if (d < bestD) {
      bestD = d
      best = other
    }
  }
  return best
}

function nudge(w: World, live: Body[], body: Body, hit: Body, need: number, s: number): boolean {
  let dx = body.sx - hit.sx
  let dy = body.sy - hit.sy
  let dist = Math.hypot(dx, dy)
  if (dist < 0.4) {
    dx = 1
    dy = 0
    dist = 1
  }
  const push = (need - dist + 1.5) / Math.max(0.02, s)
  const dirs = body.ride
    ? [[dx < 0 ? -1 : 1, 0], [dx < 0 ? 1 : -1, 0], [1, 0], [-1, 0]]
    : [[dx / dist, dy / dist], [-dy / dist, dx / dist], [dy / dist, -dx / dist], [-dx / dist, -dy / dist], [1, 0], [-1, 0], [0, 1], [0, -1]]
  let bestX = body.x
  let bestY = body.y
  let best = clearScore(live, body, body.sx, body.sy)
  for (const dir of dirs) {
    const spot = legal(w, body, body.x + dir[0] * push, body.ride ? body.y : body.y + dir[1] * push)
    if (!spot) continue
    const score = clearScore(live, body, spot.sx, spot.sy)
    if (score > best + 0.2) {
      best = score
      bestX = spot.x
      bestY = spot.y
    }
  }
  if (best < need) {
    const step = body.ride ? 40 : Math.max(48, 8 / Math.max(0.02, s))
    for (let radius = step; radius <= step * 10; radius += step) {
      const tries = body.ride ? 2 : 8
      for (let a = 0; a < tries; a++) {
        const x = body.ride ? body.x + (a === 0 ? -radius : radius) : body.x + Math.cos((a / tries) * Math.PI * 2) * radius
        const y = body.ride ? body.y : body.y + Math.sin((a / tries) * Math.PI * 2) * radius
        const spot = legal(w, body, x, y)
        if (!spot) continue
        const score = clearScore(live, body, spot.sx, spot.sy)
        if (score > best + 0.2) {
          best = score
          bestX = spot.x
          bestY = spot.y
        }
      }
      if (best >= need) break
    }
  }
  if (bestX === body.x && bestY === body.y) return false
  body.x = bestX
  body.y = bestY
  const p = worldToScreen(w, bestX, bestY, w.viewW, w.viewH)
  body.sx = p.x
  body.sy = p.y
  w.x[body.i] = bestX
  w.y[body.i] = bestY
  w.homeX[body.i] = bestX
  if (!body.ride) w.homeY[body.i] = bestY
  return true
}

function legal(w: World, body: Body, x: number, y: number): { x: number; y: number; sx: number; sy: number } | null {
  const p = clampLand(1, w.kind[body.i], x, body.ride ? body.y : y)
  if (body.ride) p.y = body.y
  if (onWater(1, w.kind[body.i], p.x, p.y)) return null
  if (body.east && (p.x < 4760 || p.x > 7000 || p.y < 1400 || p.y > 3160)) return null
  if (!body.east && (p.x < 1680 || p.x > 4080 || p.y < 1420 || p.y > 3100)) return null
  const screen = worldToScreen(w, p.x, p.y, w.viewW, w.viewH)
  if (screen.x < 22 || screen.y < 22 || screen.x > w.viewW - 22 || screen.y > w.viewH - 22) return null
  if (body.east && (p.x < MAP1_EAST_X0 + 16 || p.x >= MAP1_SAND_X0 - 16)) return null
  if (!body.east && p.x >= MAP1_EAST_X0) return null
  if (body.ride && body.east && (p.x < 4780 || p.x > 7080)) return null
  return { x: p.x, y: p.y, sx: screen.x, sy: screen.y }
}

function clearScore(live: Body[], body: Body, sx: number, sy: number): number {
  let best = 999
  for (const other of live) {
    if (other.i === body.i) continue
    best = Math.min(best, Math.hypot(other.sx - sx, other.sy - sy))
  }
  return best
}

function eastLive(w: World): number {
  let n = 0
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
    if (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) n++
  }
  return n
}

function liveBody(w: World, i: number): boolean {
  if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) return false
  const kind = w.kind[i]
  if (kind === K_STAND || kind === K_BRIDGE || w.x[i] >= MAP1_SAND_X0) return false
  return kind === K_HOUSE || kind === K_CITY || isPerson(kind) || kind <= 9
}
