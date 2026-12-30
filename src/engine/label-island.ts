import { screenToWorld, worldToScreen } from '../game/camera'
import type { World } from '../game/world'

export type IslandItem = { x: number; y: number; hw: number; hh: number; scale: number }

const HOANG: [number, number, number, number][] = [
  [824, 556, 5.2, 3.4], [834, 552, 4.4, 3.1], [838, 564, 3.8, 2.8],
  [826, 568, 4.6, 3.0], [816, 561, 3.2, 2.4], [831, 560, 2.2, 1.6]
]
const TRUONG: [number, number, number, number][] = [
  [849, 636, 4.8, 3.2], [861, 632, 4.2, 2.9], [866, 644, 3.6, 2.6],
  [851, 650, 4.4, 2.8], [841, 642, 3.1, 2.3], [859, 652, 2.8, 2.0], [855, 640, 2.0, 1.5]
]

export function islandShapes(text: string): [number, number, number, number][] {
  if (text.includes('Hoàng')) return HOANG
  if (text.includes('Trường')) return TRUONG
  return HOANG.concat(TRUONG)
}

export function coversIsland(item: IslandItem, shapes: [number, number, number, number][], w: World, cssW: number, cssH: number): boolean {
  for (const shape of shapes) {
    const p = worldToScreen(w, shape[0], shape[1], cssW, cssH)
    const rx = shape[2] * p.s + 2
    const ry = shape[3] * p.s + 2
    if (Math.abs(item.x - p.x) < item.hw + rx && Math.abs(item.y - p.y) < item.hh + ry) return true
  }
  return false
}

export function clearIslandShapes(item: IslandItem, text: string, w: World, cssW: number, cssH: number): void {
  const shapes = islandShapes(text)
  for (let n = 0; n < 24 && coversIsland(item, shapes, w, cssW, cssH); n++) {
    const world = screenToWorld(w, item.x, item.y, cssW, cssH)
    if (text.includes('Hoàng')) item.y -= 4
    else item.x += 4
    void world
  }
}
