import { camScale } from '../game/camera'
import { drawDyson, drawMech } from '../art/map-mech'
import { SUN_X, SUN_Y, type MapMech } from '../game/map-mech'
import type { World } from '../game/world'

export function paintMapMech(ctx: CanvasRenderingContext2D, w: World, m: MapMech, cssW: number, cssH: number, reduced: boolean): void {
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  const phone = cssW <= 599
  if (m.dyson > 0 && w.mapId === 3) {
    const x = ox + (SUN_X - w.camX) * s
    const y = oy + (SUN_Y - w.camY) * s
    const ds = Math.max(phone ? 0.72 : 0.45, Math.min(phone ? 1.55 : 1.4, s * (phone ? 1.35 : 1)))
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(ds, ds)
    drawDyson(ctx, m.dyson, w.time, reduced)
    ctx.restore()
  }
  for (let i = 0; i < m.n; i++) {
    const x = ox + (m.x[i] - w.camX) * s
    const y = oy + (m.y[i] - w.camY) * s
    if (x < -40 || y < -40 || x > cssW + 40 || y > cssH + 40) continue
    const floor = w.mapId === 1 ? (phone ? 1.28 : w.level >= 4 ? 0.85 : 0.7) : w.mapId === 2 ? (phone ? 2.25 : 1.45) : phone ? 0.95 : 0.55
    const scale = Math.max(floor, Math.min(phone && w.mapId === 2 ? 2.45 : phone ? 1.9 : 1.7, s * (w.mapId === 1 ? 0.95 : 1.15)))
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    paintMechMark(ctx)
    drawMech(ctx, m.kind[i], m.face[i], w.time, m.life[i], reduced)
    ctx.restore()
  }
}

function paintMechMark(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath()
  ctx.ellipse(1, 12, 16, 5, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(74,55,40,0.3)'
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(0, 0, 20, 18, 0, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,248,236,0.96)'
  ctx.lineWidth = 3.4
  ctx.stroke()
  ctx.strokeStyle = 'rgba(232,172,98,0.95)'
  ctx.lineWidth = 1.5
  ctx.stroke()
}
