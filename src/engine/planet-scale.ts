import { camScale } from '../game/camera'
import { mapPad, mapPadX } from '../game/maps'
import type { World } from '../game/world'

export const L8_EARTH_SCALE = 0.64
export const L8_JUPITER_SCALE = 2.8
export const L8_JUPITER_X = 640
export const L8_JUPITER_Y = 700

export function paintL8Bodies(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: World, cssW: number, cssH: number): void {
  if (w.level !== 8 || w.mapId !== 3) return
  drawSprite(ctx, img, w, cssW, cssH, 820, 440, 224, L8_EARTH_SCALE, true)
  drawSprite(ctx, img, w, cssW, cssH, L8_JUPITER_X, L8_JUPITER_Y, 56, L8_JUPITER_SCALE, false)
}

export function bodyScale(level: number, kind: number, x: number, y: number): number {
  if (level !== 8) return 1
  if (kind === 38) return L8_EARTH_SCALE
  if (kind === 41 && Math.abs(x - L8_JUPITER_X) < 1 && Math.abs(y - L8_JUPITER_Y) < 1) return L8_JUPITER_SCALE
  return 1
}

function drawSprite(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: World, cssW: number, cssH: number, x: number, y: number, radius: number, scale: number, cover: boolean): void {
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  const px = ox + (x - w.camX) * s
  const py = oy + (y - w.camY) * s
  const pad = mapPad(w.mapId)
  const padX = mapPadX(w.mapId)
  if (cover) {
    ctx.beginPath()
    ctx.arc(px, py, radius * s, 0, Math.PI * 2)
    ctx.fillStyle = skyAt(ctx, px, py, radius * s)
    ctx.fill()
  }
  const src = radius * 2
  const dst = src * scale * s
  ctx.save()
  ctx.beginPath()
  ctx.arc(px, py, (radius - 3) * scale * s, 0, Math.PI * 2)
  ctx.clip()
  ctx.drawImage(img, x + padX - radius, y + pad - radius, src, src, px - dst / 2, py - dst / 2, dst, dst)
  ctx.restore()
}

function skyAt(ctx: CanvasRenderingContext2D, px: number, py: number, radius: number): string {
  const dpr = ctx.getTransform().a || 1
  const x = Math.max(0, Math.min(ctx.canvas.width - 1, Math.round((px + radius + 10) * dpr)))
  const y = Math.max(0, Math.min(ctx.canvas.height - 1, Math.round(py * dpr)))
  try {
    const d = ctx.getImageData(x, y, 1, 1).data
    return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'
  } catch {
    return '#F3E6F4'
  }
}
