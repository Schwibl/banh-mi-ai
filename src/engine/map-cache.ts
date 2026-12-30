import { mapPad, mapPadX } from '../game/maps'

type Raster = { canvas: HTMLCanvasElement; sx: number; sy: number }

const rasters: (Raster | null)[] = [null, null, null, null, null]

export function warmMapRaster(mapId: number, img: HTMLImageElement): void {
  if (rasters[mapId] || typeof document === 'undefined') return
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (iw < 2 || ih < 2) return
  const scale = Math.min(1, 5120 / Math.max(iw, ih))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(iw * scale))
  canvas.height = Math.max(1, Math.round(ih * scale))
  const g = canvas.getContext('2d')
  if (!g) return
  g.drawImage(img, 0, 0, canvas.width, canvas.height)
  rasters[mapId] = { canvas, sx: canvas.width / iw, sy: canvas.height / ih }
}

export function drawMapImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, mapId: number, camX: number, camY: number, s: number, ox: number, oy: number, cssW: number, cssH: number): void {
  warmMapRaster(mapId, img)
  const pad = mapPad(mapId)
  const padX = mapPadX(mapId)
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  const x0 = Math.max(-padX, camX + (0 - ox) / s)
  const y0 = Math.max(-pad, camY + (0 - oy) / s)
  const x1 = Math.min(iw - padX, camX + (cssW - ox) / s)
  const y1 = Math.min(ih - pad, camY + (cssH - oy) / s)
  if (x1 <= x0 || y1 <= y0) return
  const raster = rasters[mapId]
  const sharp = !raster || s > raster.sx * 1.25
  const src = sharp ? img : raster.canvas
  const kx = sharp ? 1 : raster.sx
  const ky = sharp ? 1 : raster.sy
  ctx.drawImage(src, (x0 + padX) * kx, (y0 + pad) * ky, (x1 - x0) * kx, (y1 - y0) * ky, ox + (x0 - camX) * s, oy + (y0 - camY) * s, (x1 - x0) * s, (y1 - y0) * s)
}
