import { worldToScreen } from '../game/camera'
import { fallenSlot } from '../game/fallen'
import type { World } from '../game/world'
import { drawFallen } from '../art/fallen'

export function paintFallen(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number): void {
  for (let k = 0; k < w.fallenN; k++) {
    const i = fallenSlot(w, k)
    const x = w.fallenX[i]
    const y = w.fallenY[i]
    if (x < w.camX - 20 || x > w.camX + w.camW + 20 || y < w.camY - 20 || y > w.camY + w.camH + 20) continue
    const p = worldToScreen(w, x, y, cssW, cssH)
    if (p.x < -60 || p.y < -60 || p.x > cssW + 60 || p.y > cssH + 60) continue
    const scale = Math.max(w.level >= 4 ? 0.14 : 0.2, Math.min(1.5, p.s * (w.mapId === 1 ? 1.08 : 0.92)))
    const fade = 0.35 + 0.65 * ((k + 1) / Math.max(1, w.fallenN))
    ctx.save()
    ctx.globalAlpha = fade
    ctx.translate(p.x, p.y)
    ctx.scale(scale, scale)
    drawFallen(ctx, w.fallenKind[i], w.fallenFace[i], w.fallenSeed[i])
    ctx.restore()
  }
}
