import { isMinorRemain, isMobile, isRoadVehicle, isVehicle, K_JET, K_MOON, K_PLANET, K_SAT, K_STAR, K_FIGHTER, K_DREAD, K_UFO, K_PARKED, K_BOAT, ST_DEAD, ST_GONE, ST_LIVE, ST_HIT } from './kinds'
import { clampLand, onWater } from './land'
import type { World } from './world'

export function stepMotion(w: World, dt: number): void {
  w.time += dt
  if (w.reduced) {
    wrapTraffic(w)
    keepLand(w)
    return
  }
  for (let i = 0; i < w.count; i++) {
    const st = w.state[i]
    if (st === ST_GONE) continue
    const kind = w.kind[i]
    if (st === ST_DEAD) {
      if (isMinorRemain(kind)) w.hitT[i] += dt
      continue
    }
    if (st !== ST_LIVE && st !== ST_HIT) continue
    if (w.panic[i] > 0) continue
    if (kind === K_PARKED) continue
    if (isRoadVehicle(kind) || kind === 33 || kind === 37 || kind === K_JET || kind === K_FIGHTER) {
      drive(w, i, dt)
    } else if (kind === K_PLANET || kind === K_MOON || kind === K_SAT || kind === K_DREAD || kind === K_UFO) {
      orbit(w, i, dt)
    } else if (kind === K_STAR && w.mapId === 4) {
      const a = w.time * 0.08
      const dx = w.homeX[i] - 720
      const dy = w.homeY[i] - 450
      w.x[i] = 720 + dx * Math.cos(a) - dy * Math.sin(a)
      w.y[i] = 450 + dx * Math.sin(a) + dy * Math.cos(a)
    } else if (isMobile(kind) && !isVehicle(kind)) {
      walk(w, i, dt)
    }
    holdLand(w, i)
  }
}

function drive(w: World, i: number, dt: number): void {
  const dir = w.face[i] < 0 ? -1 : 1
  const spd = w.kind[i] === 19 ? 45 : w.kind[i] === 17 ? 86 : 68
  const nx = w.x[i] + dir * spd * dt
  if (w.mapId === 1 && isRoadVehicle(w.kind[i])) w.y[i] = w.face[i] < 0 ? 526 : 605
  if (onWater(w.mapId, w.kind[i], nx, w.y[i])) {
    w.face[i] = dir > 0 ? -1 : 1
    holdLand(w, i)
    return
  }
  w.x[i] = nx
  if (w.cool[i] > 0) w.cool[i] -= dt
  wrapLane(w, i)
}

function walk(w: World, i: number, dt: number): void {
  const spd = w.kind[i] === 6 ? 32 : w.kind[i] === 2 ? 16 : 22
  const nx = w.x[i] + w.face[i] * spd * dt
  const ny = w.homeY[i] + Math.sin(w.time * 2 + i) * 3
  if (onWater(w.mapId, w.kind[i], nx, ny)) {
    w.face[i] = w.face[i] < 0 ? 1 : -1
    return
  }
  w.x[i] = nx
  w.y[i] = ny
  if (w.x[i] > w.homeX[i] + 70) w.face[i] = -1
  if (w.x[i] < w.homeX[i] - 70) w.face[i] = 1
}

function orbit(w: World, i: number, dt: number): void {
  void dt
  const a = w.time * (0.22 + (i % 5) * 0.03) + i
  let cx = w.homeX[i]
  let cy = w.homeY[i]
  let rx = 28 + (i % 7) * 6
  let ry = 16 + (i % 5) * 4
  if (w.mapId === 3) {
    if (w.kind[i] === K_MOON) {
      cx = 820
      cy = 440
      rx = 78 + (i % 4) * 14
      ry = 46 + (i % 3) * 10
    } else {
      cx = 190
      cy = 480
      rx = 110 + (i % 6) * 26
      ry = 64 + (i % 5) * 14
    }
  }
  w.x[i] = cx + Math.cos(a) * rx
  w.y[i] = cy + Math.sin(a) * ry
}

function wrapTraffic(w: World): void {
  for (let i = 0; i < w.count; i++) {
    if (!isRoadVehicle(w.kind[i]) && w.kind[i] !== 33) continue
    if (w.state[i] !== ST_LIVE) continue
    w.x[i] += w.face[i] * 20 * 0.016
    wrapLane(w, i)
  }
}

function wrapLane(w: World, i: number): void {
  if (w.mapId === 1 && isRoadVehicle(w.kind[i])) {
    w.y[i] = w.face[i] < 0 ? 526 : 605
    if (w.face[i] < 0 && w.x[i] < 230) w.x[i] = 1210
    if (w.face[i] > 0 && w.x[i] > 1210) w.x[i] = 230
    return
  }
  const left = w.camX - 40
  const right = w.camX + w.camW + 40
  if (w.face[i] > 0 && w.x[i] > right) w.x[i] = left
  if (w.face[i] < 0 && w.x[i] < left) w.x[i] = right
}

function keepLand(w: World): void {
  for (let i = 0; i < w.count; i++) holdLand(w, i)
}

function holdLand(w: World, i: number): void {
  if (w.state[i] === ST_GONE) return
  if (w.mapId === 2 && w.state[i] <= 1 && isMobile(w.kind[i]) && w.kind[i] !== K_BOAT && w.kind[i] !== K_JET) {
    w.x[i] = Math.max(w.camX + 16, Math.min(w.camX + w.camW - 16, w.x[i]))
    w.y[i] = Math.max(w.camY + 16, Math.min(w.camY + w.camH - 16, w.y[i]))
  }
  if (!onWater(w.mapId, w.kind[i], w.x[i], w.y[i])) return
  const p = clampLand(w.mapId, w.kind[i], w.x[i], w.y[i])
  w.x[i] = p.x
  w.y[i] = p.y
  w.face[i] = w.face[i] < 0 ? 1 : -1
}
