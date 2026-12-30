import {
  K_HOUSE, K_UMBRELLA,
  ST_HIT, ST_IDLE, ST_LIVE, isPerson, isRoadVehicle
} from './kinds'
import { MAP1_EAST_X0, MAP1_SAND_X0 } from './map1'
import type { World } from './world'

type ViewBox = { x0: number; y0: number; x1: number; y1: number }
type Tally = { live: number; east: number; house: number; person: number; ride: number; umbrella: number }

export function spreadBanks(w: World, box: ViewBox, cap: number): void {
  if (w.level !== 4) return
  const tally = countLive(w)
  const want = Math.max(w.mobile ? 7 : 10, Math.round(cap * 0.5))
  promoteEast(w, box, cap, tally, K_HOUSE, w.mobile ? 2 : 4)
  promoteEast(w, box, cap, tally, 0, w.mobile ? 1 : 3)
  promoteEast(w, box, cap, tally, -1, w.mobile ? 1 : 2)
  promoteEast(w, box, cap, tally, K_UMBRELLA, w.mobile ? 0 : 1)
  fillEast(w, box, cap, tally, want, 0)
  fillEast(w, box, cap, tally, want, -1)
  fillEast(w, box, cap, tally, want, K_HOUSE)
  fillEast(w, box, cap, tally, want, -2)
  if (tally.east < want) return
  refillLive(w, box, cap, tally)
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
  for (let i = 0; i < w.count && have < want && tally.live < cap; i++) {
    if (w.state[i] !== ST_IDLE || !eastKind(w, i, kind) || !inside(w, i, box, 16)) continue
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

function cityEast(x: number): boolean {
  return x >= MAP1_EAST_X0 && x < MAP1_SAND_X0
}

function inside(w: World, i: number, box: ViewBox, pad: number): boolean {
  return w.x[i] >= box.x0 + pad && w.x[i] <= box.x1 - pad && w.y[i] >= box.y0 + pad && w.y[i] <= box.y1 - pad
}
