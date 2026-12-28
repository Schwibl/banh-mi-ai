import { isMobile, isVehicle, K_JET, K_MOON, K_PLANET, K_SAT, K_STAR, K_FIGHTER, K_DREAD, K_UFO, ST_DEAD, ST_GONE, ST_LIVE, ST_HIT } from './kinds'
import { clampLand, onWater } from './land'
import type { World } from './world'

export function stepMotion(w: World, dt: number): void {
  w.time += dt
  if (w.reduced) {
    wrapTraffic(w)
    return
  }
  for (let i = 0; i < w.count; i++) {
    const st = w.state[i]
    if (st === ST_GONE) continue
    const kind = w.kind[i]
    if (st === ST_DEAD) {
      if (isMobile(kind) && w.born[i] !== 1) {
        w.hitT[i] += dt
      }
      continue
    }
    if (st !== ST_LIVE && st !== ST_HIT) continue
    if (w.panic[i] > 0) continue
    if (isVehicle(kind) || kind === K_JET || kind === K_FIGHTER) {
      drive(w, i, dt)
    } else if (kind === K_PLANET || kind === K_MOON || kind === K_SAT || kind === K_DREAD || kind === K_UFO) {
      orbit(w, i, dt)
    } else if (kind === K_STAR && w.mapId === 4) {
      w.x[i] = w.homeX[i] + Math.cos(w.time * 0.15 + i) * 6
      w.y[i] = w.homeY[i] + Math.sin(w.time * 0.15 + i) * 6
    } else if (isMobile(kind) && !isVehicle(kind)) {
      walk(w, i, dt)
    }
    if (onWater(w.mapId, kind, w.x[i], w.y[i])) {
      const p = clampLand(w.mapId, kind, w.x[i], w.y[i])
      w.x[i] = p.x
      w.y[i] = p.y
      w.face[i] = w.face[i] < 0 ? 1 : -1
    }
  }
}

function drive(w: World, i: number, dt: number): void {
  const dir = w.face[i] < 0 ? -1 : 1
  const spd = w.kind[i] === 19 ? 45 : w.kind[i] === 17 ? 86 : 68
  w.x[i] += dir * spd * dt
  if (w.cool[i] > 0) w.cool[i] -= dt
  const left = w.camX - 40
  const right = w.camX + w.camW + 40
  if (dir > 0 && w.x[i] > right) w.x[i] = left
  if (dir < 0 && w.x[i] < left) w.x[i] = right
  if (onWater(w.mapId, w.kind[i], w.x[i], w.y[i])) {
    w.face[i] = dir > 0 ? -1 : 1
    const p = clampLand(w.mapId, w.kind[i], w.x[i], w.y[i])
    w.x[i] = p.x
    w.y[i] = p.y
  }
}

function walk(w: World, i: number, dt: number): void {
  const spd = w.kind[i] === 6 ? 32 : w.kind[i] === 2 ? 16 : 22
  w.x[i] += w.face[i] * spd * dt
  w.y[i] = w.homeY[i] + Math.sin(w.time * 2 + i) * 3
  if (w.x[i] > w.homeX[i] + 70) w.face[i] = -1
  if (w.x[i] < w.homeX[i] - 70) w.face[i] = 1
}

function orbit(w: World, i: number, dt: number): void {
  void dt
  const a = w.time * (0.25 + (i % 5) * 0.04) + i
  const rx = 18 + (i % 7) * 3
  const ry = 10 + (i % 5) * 2
  w.x[i] = w.homeX[i] + Math.cos(a) * rx
  w.y[i] = w.homeY[i] + Math.sin(a) * ry
}

function wrapTraffic(w: World): void {
  for (let i = 0; i < w.count; i++) {
    if (!isVehicle(w.kind[i])) continue
    if (w.state[i] !== ST_LIVE) continue
    w.x[i] += w.face[i] * 20 * 0.016
  }
}
