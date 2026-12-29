import { camScale } from '../game/camera'
import { mapPad, mapPadX } from '../game/maps'
import type { World } from '../game/world'

export const L8_EARTH_SCALE = 0.64
export const L8_JUPITER_SCALE = 2.8
export const L8_JUPITER_X = 640
export const L8_JUPITER_Y = 742

export function paintL8Bodies(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: World, cssW: number, cssH: number): void {
  if (w.level !== 8 || w.mapId !== 3) return
  scaleBody(ctx, img, w, cssW, cssH, 820, 440, 218, L8_EARTH_SCALE)
  scaleBody(ctx, img, w, cssW, cssH, L8_JUPITER_X, L8_JUPITER_Y, 168, L8_JUPITER_SCALE)
}

export function bodyScale(level: number, kind: number, x: number, y: number): number {
  if (level !== 8) return 1
  if (kind === 38) return L8_EARTH_SCALE
  if (kind === 41 && Math.abs(x - L8_JUPITER_X) < 1 && Math.abs(y - L8_JUPITER_Y) < 1) return L8_JUPITER_SCALE
  return 1
}

function scaleBody(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: World, cssW: number, cssH: number, x: number, y: number, radius: number, scale: number): void {
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  const px = ox + (x - w.camX) * s
  const py = oy + (y - w.camY) * s
  ctx.save()
  ctx.beginPath()
  ctx.arc(px, py, radius * s, 0, Math.PI * 2)
  ctx.clip()
  ctx.translate(px, py)
  ctx.scale(scale, scale)
  ctx.translate(-px, -py)
  drawFull(ctx, img, w, s, ox, oy)
  ctx.restore()
}

function drawFull(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: World, s: number, ox: number, oy: number): void {
  const pad = mapPad(w.mapId)
  const padX = mapPadX(w.mapId)
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  ctx.drawImage(img, 0, 0, iw, ih, ox + (-padX - w.camX) * s, oy + (-pad - w.camY) * s, iw * s, ih * s)
}
