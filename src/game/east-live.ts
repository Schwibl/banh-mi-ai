import {
  K_BRIDGE, K_CITY, K_EARTH, K_FLAG, K_FORT, K_HOUSE, K_MOON, K_MOUNTAIN, K_PLANET, K_STAND, K_SUN, K_UMBRELLA,
  ST_HIT, ST_IDLE, ST_LIVE, isPerson, isRoadVehicle, minLive
} from './kinds'
import { MAP1_EAST_X0, MAP1_SAND_X0 } from './map1'
import type { World } from './world'

type ViewBox = { x0: number; y0: number; x1: number; y1: number }
type Tally = { live: number; east: number; house: number; person: number; ride: number; umbrella: number }

export function spreadBanks(w: World, box: ViewBox, cap: number): void {
  if (w.level !== 4) return
  const tally = countLive(w)
  const want = Math.max(w.mobile ? 7 : 10, Math.round(cap * 0.5))
  if (shareReady(w, tally, want, cap)) return
  promoteEast(w, box, cap, tally, K_HOUSE, w.mobile ? 2 : 4)
  promoteEast(w, box, cap, tally, 0, w.mobile ? 1 : 3)
  promoteEast(w, box, cap, tally, -1, w.mobile ? 1 : 2)
  promoteEast(w, box, cap, tally, K_UMBRELLA, w.mobile ? 0 : 1)
  fillEast(w, box, cap, tally, want, 0)
  fillEast(w, box, cap, tally, want, -1)
  fillEast(w, box, cap, tally, want, K_HOUSE)
  fillEast(w, box, cap, tally, want, -2)
  trimEast(w, tally, want)
  refillLive(w, box, cap, tally)
  makeEastRoom(w, tally, want)
}

function shareReady(w: World, tally: Tally, want: number, cap: number): boolean {
  if (tally.live !== cap || tally.east < want) return false
  if (tally.house < (w.mobile ? 2 : 4)) return false
  if (tally.person < (w.mobile ? 1 : 3)) return false
  if (tally.ride < (w.mobile ? 1 : 2)) return false
  if (!w.mobile && tally.umbrella < 1) return false
  return true
}

function countLive(w: World): Tally {
  const tally = { live: 0, east: 0, house: 0, person: 0, ride: 0, umbrella: 0 }
  for (let i = 0; i < w.count; i++) bump(w, i, tally, 1)
  return tally
}

function bump(w: World, i: number, tally: Tally, dir: number): void {
  if (dir > 0 && w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) return
  tally.live += dir
  if (w.kind[i] === K_UMBRELLA && w.x[i] >= MAP1_EAST_X0) tally.umbrella += dir
  if (!cityEast(w.x[i])) return
  tally.east += dir
  if (w.kind[i] === K_HOUSE) tally.house += dir
  if (isPerson(w.kind[i])) tally.person += dir
  if (isRoadVehicle(w.kind[i])) tally.ride += dir
}

function promoteEast(w: World, box: ViewBox, cap: number, tally: Tally, kind: number, want: number): void {
  fillEast(w, box, cap, tally, want, kind, kindHave(tally, kind))
}

function kindHave(tally: Tally, kind: number): number {
  if (kind === K_HOUSE) return tally.house
  if (kind === 0) return tally.person
  if (kind === -1) return tally.ride
  if (kind === K_UMBRELLA) return tally.umbrella
  return tally.east
}

function fillEast(w: World, box: ViewBox, cap: number, tally: Tally, want: number, kind: number, have = tally.east): void {
  for (let i = 0; i < w.count && have < want; i++) {
    if (w.state[i] !== ST_IDLE || !eastKind(w, i, kind) || !inside(w, i, box, 16)) continue
    if (tally.live >= cap && !dropWest(w, tally)) break
    w.state[i] = ST_LIVE
    bump(w, i, tally, 1)
    have++
  }
}

function eastKind(w: World, i: number, kind: number): boolean {
  if (kind === K_UMBRELLA) return w.kind[i] === K_UMBRELLA && w.x[i] >= MAP1_EAST_X0
  if (!cityEast(w.x[i])) return false
  if (kind === 0) return isPerson(w.kind[i])
  if (kind === -1) return isRoadVehicle(w.kind[i])
  if (kind === -2) return true
  return w.kind[i] === kind
}

function trimEast(w: World, tally: Tally, want: number): void {
  const houseWant = w.mobile ? 2 : 4
  const personWant = w.mobile ? 1 : 3
  const rideWant = w.mobile ? 1 : 2
  const umbrellaWant = w.mobile ? 0 : 1
  while (tally.east > want) {
    let pick = -1
    let best = -1
    const cx = w.camX + w.camW / 2
    const cy = w.camY + w.camH / 2
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE || !cityEast(w.x[i]) || pinned(w.kind[i])) continue
      if (w.kind[i] === K_HOUSE && tally.house <= houseWant) continue
      if (isPerson(w.kind[i]) && tally.person <= personWant) continue
      if (isRoadVehicle(w.kind[i]) && tally.ride <= rideWant) continue
      if (w.kind[i] === K_UMBRELLA && tally.umbrella <= umbrellaWant) continue
      const dx = w.x[i] - cx
      const dy = w.y[i] - cy
      const d = dx * dx + dy * dy
      if (d > best) {
        best = d
        pick = i
      }
    }
    if (pick < 0) break
    w.state[pick] = ST_IDLE
    bump(w, pick, tally, -1)
  }
}

function makeEastRoom(w: World, tally: Tally, want: number): void {
  const floor = minLive(w.level, w.mobile)
  while (tally.east < want && tally.live > floor && dropWest(w, tally)) {}
}

function refillLive(w: World, box: ViewBox, cap: number, tally: Tally): void {
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < w.count && tally.live < cap; i++) {
      if (w.state[i] !== ST_IDLE || !inside(w, i, box, 16)) continue
      if (pass === 0 && cityEast(w.x[i])) continue
      w.state[i] = ST_LIVE
      bump(w, i, tally, 1)
    }
  }
}

function dropWest(w: World, tally: Tally): boolean {
  for (const city of [false, true]) {
    let pick = -1
    let best = -1
    const cx = w.camX + w.camW / 2
    const cy = w.camY + w.camH / 2
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE || cityEast(w.x[i])) continue
      if (city ? w.kind[i] !== K_CITY : pinned(w.kind[i])) continue
      const dx = w.x[i] - cx
      const dy = w.y[i] - cy
      const d = dx * dx + dy * dy
      if (d > best) {
        best = d
        pick = i
      }
    }
    if (pick >= 0) {
      w.state[pick] = ST_IDLE
      bump(w, pick, tally, -1)
      return true
    }
  }
  return false
}

function pinned(kind: number): boolean {
  return kind === K_STAND || kind === K_BRIDGE || kind === K_EARTH || kind === K_MOON || kind === K_SUN || kind === K_PLANET || kind === K_CITY || kind === K_MOUNTAIN || kind === K_FLAG || kind === K_FORT
}

function cityEast(x: number): boolean {
  return x >= MAP1_EAST_X0 && x < MAP1_SAND_X0
}

function inside(w: World, i: number, box: ViewBox, pad: number): boolean {
  return w.x[i] >= box.x0 + pad && w.x[i] <= box.x1 - pad && w.y[i] >= box.y0 + pad && w.y[i] <= box.y1 - pad
}
