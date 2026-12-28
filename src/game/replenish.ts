import { addEnt, compactGone, recount, type World } from './world'
import { liveInside } from './spawn'
import { minLive, wantLive, K_PERSON, K_SCOOTER, K_SAT, K_FIGHTER, K_SOLDIER, K_CAR, K_UFO, ST_DEAD, ST_GONE, isMinorRemain, isRoadVehicle } from './kinds'
import { landSpot, onWater } from './land'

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
    if (spawnOne(w, n)) spawned++
  }
  recount(w)
  return spawned
}

function spawnOne(w: World, n: number): boolean {
  const kind = pickKind(w, n)
  const spot = placeSpot(w, n, kind)
  if (!spot) return false
  const face = spot.face
  return addEnt(w, kind, spot.x, spot.y, 0, face, w.level) >= 0
}

function placeSpot(w: World, n: number, kind: number): { x: number; y: number; face: number } | null {
  if (w.mapId === 1 && isRoadVehicle(kind)) {
    const lane = n % 2
    const y = lane ? 605 : 526
    const x = w.camX + 24 + ((n * 47) % Math.max(40, w.camW - 48))
    const face = lane ? 1 : -1
    if (x < 230 || x > 1210) return { x: lane ? 280 : 1120, y, face }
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

function pickKind(w: World, n: number): number {
  if (w.level <= 1) return n % 3 === 0 ? 10 : n % 3 === 1 ? 7 : 1
  if (w.level <= 3) return n % 4 === 0 ? K_SCOOTER : n % 4 === 1 ? K_CAR : n % 4 === 2 ? K_PERSON : 4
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
