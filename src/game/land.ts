import { waterOk } from './kinds'
import { map2Water } from './water-mask'

export function onWater(mapId: number, kind: number, x: number, y: number): boolean {
  if (waterOk(kind)) return false
  if (mapId === 2) return wetFoot(x, y)
  if (mapId === 3 || mapId === 4) return false
  if (mapId === 1) {
    if (y > 500 && y < 630 && x > 216 && x < 1224) return kind < 17 || kind === 10 || kind === 11
    return false
  }
  return false
}

export function clampLand(mapId: number, kind: number, x: number, y: number): { x: number; y: number } {
  if (!onWater(mapId, kind, x, y)) return { x, y }
  if (mapId === 2) return nearestLand(kind, x, y)
  if (mapId === 1 && y > 500 && y < 630) return { x, y: y < 565 ? 488 : 642 }
  return { x, y: Math.min(y, 490) }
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
