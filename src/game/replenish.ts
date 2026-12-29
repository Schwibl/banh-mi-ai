import { addEnt, compactGone, recount, type World } from './world'
import { liveInside } from './spawn'
import { minLive, wantLive, K_PERSON, K_SCOOTER, K_SAT, K_FIGHTER, K_SOLDIER, K_CAR, K_UFO, ST_DEAD, ST_GONE, ST_LIVE, isMinorRemain, isRoadVehicle, isFood, MAX_ENT } from './kinds'
import { landSpot, onWater } from './land'
import { TABLE_SPOTS, foodKind, onTable } from './food'
import { MAP1_LANE_BOT, MAP1_LANE_LEFT, MAP1_LANE_RIGHT, MAP1_LANE_TOP, map1X } from './map1'

export function collectRemains(w: World): void {
  let minorDead = 0
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] === ST_DEAD && isMinorRemain(w.kind[i])) minorDead++
  }
  if (minorDead <= 12) {
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_DEAD && isMinorRemain(w.kind[i]) && w.hitT[i] > 3) w.state[i] = ST_GONE
    }
  } else {
    while (minorDead > 12) {
      let oldest = -1
      let oldestT = -1
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] === ST_DEAD && isMinorRemain(w.kind[i]) && w.hitT[i] > oldestT) {
          oldestT = w.hitT[i]
          oldest = i
        }
      }
      if (oldest < 0) break
      w.state[oldest] = ST_GONE
      minorDead--
    }
  }
  compactGone(w)
}

export function replenish(w: World, force: boolean): number {
  collectRemains(w)
  const have = liveInside(w)
  const min = minLive(w.level, w.mobile)
  const want = wantLive(w.level, w.mobile)
  if (!force && have >= want) {
    recount(w)
    return 0
  }
  if (have >= min && !force && have >= want) return 0
  const need = Math.max(0, (have < min ? min + 2 : want) - have)
  let spawned = 0
  for (let n = 0; n < need; n++) {
    ensureRoom(w)
    if (spawnOne(w, n) || spawnOne(w, n + 5)) spawned++
  }
  recount(w)
  return spawned
}

function ensureRoom(w: World): void {
  if (w.count < MAX_ENT) return
  compactGone(w)
  if (w.count < MAX_ENT) return
  let pick = -1
  let best = -1
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_DEAD) continue
    if (w.hitT[i] >= best) {
      best = w.hitT[i]
      pick = i
    }
  }
  if (pick < 0) {
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE) continue
      if (isMinorRemain(w.kind[i])) {
        pick = i
        break
      }
    }
  }
  if (pick >= 0) {
    w.state[pick] = ST_GONE
    compactGone(w)
  }
}

function spawnOne(w: World, n: number): boolean {
  const kind = pickKind(w, n)
  const spot = placeSpot(w, n, kind)
  if (!spot) return false
  const i = addEnt(w, kind, spot.x, spot.y, 0, spot.face, w.level)
  if (i < 0) return false
  if (isFood(kind)) w.cool[i] = 0.42
  return true
}

function placeSpot(w: World, n: number, kind: number): { x: number; y: number; face: number } | null {
  if (w.level <= 1 || isFood(kind)) return tableSpot(w, n)
  if (w.mapId === 1 && isRoadVehicle(kind)) {
    const lane = n % 2
    const y = lane ? MAP1_LANE_BOT : MAP1_LANE_TOP
    const face = lane ? 1 : -1
    const prefer = w.camX + 24 + ((n * 83 + w.count * 29) % Math.max(40, w.camW - 48))
    const x = clearLaneX(w, y, prefer)
    if (x < MAP1_LANE_LEFT || x > MAP1_LANE_RIGHT) return { x: clearLaneX(w, y, lane ? map1X(280) : map1X(1120)), y, face }
    return { x, y, face }
  }
  const edge = n % 4
  let x = w.camX + 20
  let y = w.camY + 20
  if (edge === 0) {
    x = w.camX + 18
    y = w.camY + w.camH * (0.2 + (n % 5) * 0.12)
  } else if (edge === 1) {
    x = w.camX + w.camW - 18
    y = w.camY + w.camH * (0.25 + (n % 5) * 0.12)
  } else if (edge === 2) {
    x = w.camX + w.camW * (0.2 + (n % 5) * 0.12)
    y = w.camY + 18
  } else {
    x = w.camX + w.camW * (0.22 + (n % 5) * 0.12)
    y = w.camY + w.camH - 18
  }
  const p = landSpot(w.mapId, kind, x, y)
  if (!p || onWater(w.mapId, kind, p.x, p.y)) return null
  const px = Math.max(w.camX + 16, Math.min(w.camX + w.camW - 16, p.x))
  const py = Math.max(w.camY + 16, Math.min(w.camY + w.camH - 16, p.y))
  if (onWater(w.mapId, kind, px, py)) return null
  const face = edge === 1 || edge === 3 ? -1 : 1
  return { x: px, y: py, face }
}

function tableSpot(w: World, n: number): { x: number; y: number; face: number } | null {
  const count = TABLE_SPOTS.length / 2
  for (let k = 0; k < count; k++) {
    const i = (n + k) % count
    const x = TABLE_SPOTS[i * 2]
    const y = TABLE_SPOTS[i * 2 + 1]
    if (!onTable(x, y) || spotBusy(w, x, y)) continue
    return { x, y, face: 1 }
  }
  const x = 640 + (n * 17) % 160
  const y = 350 + (n * 13) % 90
  if (!spotBusy(w, x, y)) return { x, y, face: 1 }
  return { x: 700 + (n % 5) * 8, y: 400 + (n % 4) * 6, face: 1 }
}

function spotBusy(w: World, x: number, y: number): boolean {
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] > 1) continue
    const dx = w.x[i] - x
    const dy = w.y[i] - y
    if (dx * dx + dy * dy < 26 * 26) return true
  }
  return false
}

function clearLaneX(w: World, y: number, prefer: number): number {
  if (!laneBusy(w, y, prefer)) return prefer
  for (let d = 52; d <= 920; d += 40) {
    const right = prefer + d
    const left = prefer - d
    if (right <= MAP1_LANE_RIGHT && !laneBusy(w, y, right)) return right
    if (left >= MAP1_LANE_LEFT && !laneBusy(w, y, left)) return left
  }
  return prefer
}

function laneBusy(w: World, y: number, x: number): boolean {
  for (let i = 0; i < w.count; i++) {
    if (!isRoadVehicle(w.kind[i]) || w.state[i] > 1) continue
    if (Math.abs(w.y[i] - y) > 10) continue
    if (Math.abs(w.x[i] - x) < 58) return true
  }
  return false
}

function pickKind(w: World, n: number): number {
  if (w.level <= 1) return foodKind(n + w.count)
  if (w.level <= 4) return n % 4 === 0 ? K_SCOOTER : n % 4 === 1 ? K_CAR : n % 4 === 2 ? K_PERSON : 4
  if (w.level <= 6) return n % 3 === 0 ? K_SOLDIER : n % 3 === 1 ? K_PERSON : 1
  if (w.level <= 8) return n % 2 === 0 ? K_FIGHTER : K_SAT
  return n % 2 === 0 ? K_UFO : K_FIGHTER
}

export function pickAutoTarget(w: World): number {
  const min = minLive(w.level, w.mobile)
  if (liveInside(w) <= min) return -1
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== 0 && w.state[i] !== 1) continue
    if (w.x[i] < w.camX || w.x[i] > w.camX + w.camW) continue
    if (w.y[i] < w.camY || w.y[i] > w.camY + w.camH) continue
    return i
  }
  return -1
}
