import { waterOk } from './kinds'
import {
  MAP1_RIVER_X0, MAP1_RIVER_X1, MAP1_ROAD_DN, MAP1_ROAD_MID, MAP1_ROAD_UP,
  MAP1_ROAD_X0, MAP1_ROAD_X1, MAP1_ROAD_Y0, MAP1_ROAD_Y1, MAP1_SEA_X0, map1Marble, map1River, map1Solid
} from './map1'
import { map2Water } from './water-mask'

export function onWater(mapId: number, kind: number, x: number, y: number): boolean {
  if (mapId === 1 && map1Solid(x, y)) return true
  if (waterOk(kind)) return false
  if (mapId === 2) return wetFoot(x, y)
  if (mapId === 3 || mapId === 4) return false
  if (mapId === 1) {
    if (map1River(x, y)) return true
    if (y > MAP1_ROAD_Y0 && y < MAP1_ROAD_Y1 && x > MAP1_ROAD_X0 && x < MAP1_ROAD_X1) {
      return kind < 17 || kind === 10 || kind === 11
    }
    return false
  }
  return false
}

export function clampLand(mapId: number, kind: number, x: number, y: number): { x: number; y: number } {
  if (!onWater(mapId, kind, x, y)) return { x, y }
  if (mapId === 2) return nearestLand(kind, x, y)
  if (mapId === 1 && map1Solid(x, y)) return solidBank(kind, x, y)
  if (mapId === 1 && map1River(x, y)) return riverBank(kind, x, y)
  if (mapId === 1 && y > MAP1_ROAD_Y0 && y < MAP1_ROAD_Y1) return { x, y: y < MAP1_ROAD_MID ? MAP1_ROAD_UP : MAP1_ROAD_DN }
  return { x, y }
}

export function landSpot(mapId: number, kind: number, x: number, y: number): { x: number; y: number } | null {
  if (!onWater(mapId, kind, x, y)) return { x, y }
  const p = clampLand(mapId, kind, x, y)
  if (!onWater(mapId, kind, p.x, p.y)) return p
  return null
}

function wetFoot(x: number, y: number): boolean {
  return map2Water(x, y) || map2Water(x - 8, y) || map2Water(x + 8, y) || map2Water(x, y - 8) || map2Water(x, y + 8)
}

function nearestLand(kind: number, x: number, y: number): { x: number; y: number } {
  for (let r = 6; r <= 280; r += 6) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2
      const nx = x + Math.cos(ang) * r
      const ny = y + Math.sin(ang) * r
      if (!onWater(2, kind, nx, ny)) return { x: nx, y: ny }
    }
  }
  return { x: 520, y: 420 }
}

function solidBank(kind: number, x: number, y: number): { x: number; y: number } {
  if (map1Marble(x, y)) {
    const nx = x < 6830 ? 6520 : 7140
    if (!onWater(1, kind, nx, y)) return { x: nx, y }
    return { x: 6400, y: 3000 }
  }
  const ny = 1500
  if (!onWater(1, kind, x, ny)) return { x: Math.min(x, 7280), y: ny }
  return { x: 6200, y: 1560 }
}

function riverBank(kind: number, x: number, y: number): { x: number; y: number } {
  if (x >= MAP1_SEA_X0) return { x: MAP1_SEA_X0 - 24, y }
  const left = MAP1_RIVER_X0 - 24
  const right = MAP1_RIVER_X1 + 24
  const nx = x < (MAP1_RIVER_X0 + MAP1_RIVER_X1) / 2 ? left : right
  if (!onWater(1, kind, nx, y)) return { x: nx, y }
  if (y < 700) return { x: nx, y: nx >= MAP1_RIVER_X1 ? 1500 : 760 }
  if (nx >= MAP1_RIVER_X1 && y < 1500) return { x: nx, y: 1500 }
  return { x: left, y }
}
