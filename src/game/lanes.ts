import { K_BOAT, isRoadVehicle } from './kinds'
import { MAP1_LANE_BOT, MAP1_LANE_TOP, MAP1_RIVER_X0, MAP1_RIVER_X1 } from './map1'
import type { World } from './world'

export const DISTRICT_TOP = 1455
export const DISTRICT_BOT = 2555
export const DISTRICT_LEFT = 1680
export const DISTRICT_RIGHT = 7040
export const RIVER_LANE = (MAP1_RIVER_X0 + MAP1_RIVER_X1) / 2

export function onDistrictRoad(y: number): boolean {
  return Math.abs(y - DISTRICT_TOP) < 40 || Math.abs(y - DISTRICT_BOT) < 40
}

export function holdLane(w: World, i: number): void {
  if (w.mapId !== 1) return
  if (w.kind[i] === K_BOAT) {
    w.x[i] = RIVER_LANE
    return
  }
  if (!isRoadVehicle(w.kind[i])) return
  if (onDistrictRoad(w.homeY[i]) || onDistrictRoad(w.y[i])) {
    w.y[i] = w.homeY[i] < 2000 ? DISTRICT_TOP : DISTRICT_BOT
    return
  }
  if (Math.abs(w.homeY[i] - MAP1_LANE_TOP) > 28 && Math.abs(w.homeY[i] - MAP1_LANE_BOT) > 28) return
  w.y[i] = w.face[i] < 0 ? MAP1_LANE_TOP : MAP1_LANE_BOT
}

export function wrapMap1(w: World, i: number): boolean {
  if (w.mapId !== 1) return false
  if (w.kind[i] === K_BOAT) {
    if (w.y[i] < 80) w.y[i] = 3920
    if (w.y[i] > 3920) w.y[i] = 80
    w.x[i] = RIVER_LANE
    return true
  }
  if (!isRoadVehicle(w.kind[i])) return false
  holdLane(w, i)
  if (!onDistrictRoad(w.y[i])) return false
  const east = w.level === 4 && w.homeX[i] >= 4740
  const left = w.level === 4 ? (east ? 4780 : DISTRICT_LEFT) : DISTRICT_LEFT
  const right = w.level === 4 ? (east ? 7080 : 4080) : DISTRICT_RIGHT
  if (w.face[i] < 0 && w.x[i] < left) w.x[i] = right
  if (w.face[i] > 0 && w.x[i] > right) w.x[i] = left
  return true
}
