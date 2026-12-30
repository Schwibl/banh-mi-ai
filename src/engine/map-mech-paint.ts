import { camScale } from '../game/camera'
import { drawDyson, drawMech } from '../art/map-mech'
import { SUN_X, SUN_Y, type MapMech } from '../game/map-mech'
import type { World } from '../game/world'

export function paintMapMech(ctx: CanvasRenderingContext2D, w: World, m: MapMech, cssW: number, cssH: number, reduced: boolean): void {
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  if (m.dyson > 0 && w.mapId === 3) {
    const x = ox + (SUN_X - w.camX) * s
    const y = oy + (SUN_Y - w.camY) * s
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(Math.max(0.35, Math.min(1.4, s)), Math.max(0.35, Math.min(1.4, s)))
    drawDyson(ctx, m.dyson, w.time, reduced)
    ctx.restore()
  }
  for (let i = 0; i < m.n; i++) {
    const x = ox + (m.x[i] - w.camX) * s
    const y = oy + (m.y[i] - w.camY) * s
    if (x < -40 || y < -40 || x > cssW + 40 || y > cssH + 40) continue
    const floor = w.mapId === 1 && w.level >= 4 ? 0.85 : w.mapId === 2 ? (cssW <= 599 ? 1.9 : 1.45) : 0.55
    const scale = Math.max(floor, Math.min(cssW <= 599 && w.mapId === 2 ? 2.15 : 1.7, s * (w.mapId === 1 ? 0.95 : 1.15)))
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    drawMech(ctx, m.kind[i], m.face[i], w.time, m.life[i], reduced)
    ctx.restore()
  }
}
