import { isFood, isMinorRemain, isMobile, isRoadVehicle, isVehicle, K_JET, K_MOON, K_PLANET, K_SAT, K_STAR, K_FIGHTER, K_DREAD, K_UFO, K_PARKED, K_BOAT, ST_DEAD, ST_GONE, ST_LIVE, ST_HIT } from './kinds'
import { clampLand, onWater } from './land'
import { MAP1_LANE_LEFT, MAP1_LANE_RIGHT } from './map1'
import { holdLane, wrapMap1 } from './lanes'
import type { World } from './world'

export function stepMotion(w: World, dt: number): void {
  w.time += dt
  if (w.reduced) {
    tickFood(w, dt)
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
    if (isFood(kind)) {
      if (w.cool[i] > 0) w.cool[i] = Math.max(0, w.cool[i] - dt)
      w.x[i] = w.homeX[i]
      w.y[i] = w.homeY[i]
      continue
    }
    if (w.panic[i] > 0) continue
    if (kind === K_PARKED) continue
    if (isRoadVehicle(kind) || kind === K_BOAT || kind === 33 || kind === 37 || kind === K_JET || kind === K_FIGHTER) {
      drive(w, i, dt)
    } else if (kind === K_PLANET || kind === K_MOON) {
      w.x[i] = w.homeX[i]
      w.y[i] = w.homeY[i]
    } else if (kind === K_SAT || kind === K_DREAD || kind === K_UFO) {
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
  holdLane(w, i)
  if (w.kind[i] === K_BOAT && w.mapId === 2) {
    w.x[i] += dir * 16 * dt
    w.y[i] = w.homeY[i]
    if (Math.abs(w.x[i] - w.homeX[i]) > 22) w.face[i] = dir > 0 ? -1 : 1
    return
  }
  if (w.kind[i] === K_BOAT) { w.y[i] += dir * 36 * dt; wrapLane(w, i); return }
  const nx = w.x[i] + dir * spd * dt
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
  if (w.mapId === 3 && w.kind[i] === K_SAT) {
    const slot = satSlot(w, i)
    const ring = slot % 5
    cx = 820
    cy = 440
    rx = 64 + ring * 18
    ry = 36 + ring * 11
    const phase = slot * 2.399963 + ring * 0.41
    w.x[i] = cx + Math.cos(w.time * 0.2 + phase) * rx
    w.y[i] = cy + Math.sin(w.time * 0.2 + phase) * ry
    return
  }
  w.x[i] = cx + Math.cos(a) * rx
  w.y[i] = cy + Math.sin(a) * ry
}

function satSlot(w: World, i: number): number {
  let slot = 0
  for (let k = 0; k < i; k++) if (w.kind[k] === K_SAT) slot++
  return slot
}

function tickFood(w: World, dt: number): void {
  for (let i = 0; i < w.count; i++) {
    if (!isFood(w.kind[i]) || w.state[i] > 1) continue
    if (w.cool[i] > 0) w.cool[i] = Math.max(0, w.cool[i] - dt)
    w.x[i] = w.homeX[i]; w.y[i] = w.homeY[i]
  }
}

function wrapTraffic(w: World): void {
  for (let i = 0; i < w.count; i++) {
    if (!isRoadVehicle(w.kind[i]) && w.kind[i] !== 33) continue
    if (w.state[i] !== ST_LIVE) continue; w.x[i] += w.face[i] * 20 * 0.016
    wrapLane(w, i)
  }
}

function wrapLane(w: World, i: number): void {
  if (wrapMap1(w, i)) { keepCarrier(w, i); return }
  if (w.mapId === 1 && isRoadVehicle(w.kind[i])) {
    holdLane(w, i)
    if (w.face[i] < 0 && w.x[i] < MAP1_LANE_LEFT) w.x[i] = wrapLaneX(w, i, MAP1_LANE_RIGHT)
    if (w.face[i] > 0 && w.x[i] > MAP1_LANE_RIGHT) w.x[i] = wrapLaneX(w, i, MAP1_LANE_LEFT)
    keepCarrier(w, i)
    return
  }
  const left = w.camX - 40
  const right = w.camX + w.camW + 40
  if (w.face[i] > 0 && w.x[i] > right) w.x[i] = left
  if (w.face[i] < 0 && w.x[i] < left) w.x[i] = right
  keepCarrier(w, i)
}

function wrapLaneX(w: World, i: number, prefer: number): number {
  const y = w.y[i]
  if (!laneNear(w, i, y, prefer)) return prefer
  for (let d = 48; d <= 240; d += 36) {
    const a = prefer + (prefer < (MAP1_LANE_LEFT + MAP1_LANE_RIGHT) / 2 ? d : -d)
    if (a >= MAP1_LANE_LEFT && a <= MAP1_LANE_RIGHT && !laneNear(w, i, y, a)) return a
  }
  return prefer
}

function laneNear(w: World, skip: number, y: number, x: number): boolean {
  for (let k = 0; k < w.count; k++) {
    if (k === skip || !isRoadVehicle(w.kind[k]) || w.state[k] > 1) continue
    if (Math.abs(w.y[k] - y) > 10) continue
    if (Math.abs(w.x[k] - x) < 54) return true
  }
  return false
}

function keepCarrier(w: World, i: number): void {
  if (w.kind[i] !== 36 || w.mapId !== 2) return
  if (w.homeX[i] < 400) {
    w.x[i] = Math.max(110, Math.min(180, w.x[i]))
    w.y[i] = Math.max(670, Math.min(730, w.y[i]))
    return
  }
  if (w.homeY[i] < 720) {
    w.x[i] = Math.max(1200, Math.min(1280, w.x[i]))
    w.y[i] = Math.max(650, Math.min(710, w.y[i]))
    return
  }
  w.x[i] = Math.max(1256, Math.min(1308, w.x[i]))
  w.y[i] = Math.max(744, Math.min(780, w.y[i]))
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
  keepCarrier(w, i)
  if (!onWater(w.mapId, w.kind[i], w.x[i], w.y[i])) return
  const p = clampLand(w.mapId, w.kind[i], w.x[i], w.y[i])
  w.x[i] = p.x
  w.y[i] = p.y
  w.face[i] = w.face[i] < 0 ? 1 : -1
}
