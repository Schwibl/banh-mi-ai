import { dropOldestFallen, remainCap } from './fallen'
import { addEnt, compactGone, recount, type World } from './world'
import { liveInside, seedHome } from './spawn'
import { minLive, wantLive, K_PERSON, K_SCOOTER, K_SAT, K_FIGHTER, K_SOLDIER, K_CAR, K_COP, K_UFO, ST_DEAD, ST_GONE, ST_HIT, ST_LIVE, isMinorRemain, isFood, MAX_ENT } from './kinds'
import { foodKind } from './food'
import { balanceLive, inVisible, liveCap, recycleIdle } from './view'
import { MAP1_EAST_X0, MAP1_SAND_X0 } from './map1'
import { placeSpot } from './spawn-spot'

export function collectRemains(w: World): void {
  let minorDead = 0
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] === ST_DEAD && isMinorRemain(w.kind[i])) minorDead++
  }
  const cap = remainCap(w.level)
  if (minorDead <= cap) compactGone(w)
  else {
    while (minorDead > cap) {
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
  balanceLive(w)
  recycleIdle(w)
  recount(w)
  const have = liveInside(w)
  const min = minLive(w.level, w.mobile)
  const cap = liveCap(w)
  const want = Math.min(wantLive(w.level, w.mobile), cap)
  if (w.live >= cap || (!force && have >= want)) {
    return 0
  }
  const need = Math.min(Math.max(0, cap - w.live), Math.max(0, (have < min ? min + 2 : want) - have))
  let spawned = 0
  for (let n = 0; n < need; n++) {
    ensureRoom(w)
    if (spawnOne(w, n) || spawnOne(w, n + 5)) spawned++
    else if (w.fallenN > 0) {
      dropOldestFallen(w)
      if (spawnOne(w, n) || spawnOne(w, n + 5)) spawned++
    }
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
  const freeSeed = w.level === 4 && eastShort(w)
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_DEAD) continue
    if (!freeSeed && seedHome(w, w.kind[i], w.homeX[i], w.homeY[i])) continue
    if (w.hitT[i] >= best) { best = w.hitT[i]; pick = i }
  }
  if (pick < 0) {
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE || !isMinorRemain(w.kind[i])) continue
      pick = i
      break
    }
  }
  if (pick >= 0) { w.state[pick] = ST_GONE; compactGone(w) }
}

function eastShort(w: World): boolean {
  let east = 0
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
    if (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) east++
  }
  return east < Math.max(w.mobile ? 7 : 10, Math.round(liveCap(w) * 0.5))
}

function spawnOne(w: World, n: number): boolean {
  const kind = pickKind(w, n)
  const spot = placeSpot(w, n, kind)
  if (!spot) return false
  if (w.level === 4 && eastShort(w) && (spot.x < MAP1_EAST_X0 || spot.x >= MAP1_SAND_X0)) return false
  const i = addEnt(w, kind, spot.x, spot.y, 0, spot.face, w.level)
  if (i < 0) return false
  if (isFood(kind)) w.cool[i] = 0.42
  return true
}

function pickKind(w: World, n: number): number {
  if (w.level <= 1) return foodKind(n + w.count)
  if (w.level === 4) return w.baked % 16 === 0 ? K_COP : n % 4 === 0 ? K_SCOOTER : n % 4 === 1 ? K_CAR : n % 4 === 2 ? K_PERSON : 4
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
    if (!inVisible(w, w.x[i], w.y[i])) continue
    return i
  }
  return -1
}
