import { RADIUS } from '../art/catalog'
import { liveKind } from '../scenes/catalog'
import type { SceneItem } from '../scenes/types'
import { sceneScale } from './motion'

export function hitItem(items: SceneItem[], destruction: number, x: number, y: number, worldW: number, worldH: number): number {
  const { sx, sy, us } = sceneScale(worldW, worldH)
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i]
    const kind = liveKind(it, destruction)
    const r = (RADIUS[kind] ?? 50) * it.s * us
    const dx = x - it.x * sx
    const dy = y - it.y * sy
    if (dx * dx + dy * dy <= r * r) return i
  }
  return -1
}
