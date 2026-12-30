import { MAP1_SEA_X0 } from './map1'
import { map2Water } from './water-mask'

export function isSea(mapId: number, x: number, y: number): boolean {
  if (mapId === 1) return x >= MAP1_SEA_X0 && y >= 0
  if (mapId === 2) return map2Water(x, y)
  return false
}
