import { RADIUS } from '../art/catalog'
import { liveKind } from '../scenes/catalog'
import type { SceneItem } from '../scenes/types'

export function hitItem(items: SceneItem[], destruction: number, x: number, y: number, worldW: number, worldH: number): number {
  const sx = worldW / 1200
  const sy = worldH / 720
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i]
    const kind = liveKind(it, destruction)
    const r = (RADIUS[kind] ?? 50) * it.s * Math.max(sx, sy)
    const dx = x - it.x * sx
    const dy = y - it.y * sy
    if (dx * dx + dy * dy <= r * r) return i
  }
  return -1
}
