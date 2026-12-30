import { mapPad, mapPadX } from '../game/maps'

type Raster = { canvas: HTMLCanvasElement; sx: number; sy: number }

const rasters: (Raster | null)[] = [null, null, null, null, null]
let keepA = 1
let keepB = 2

export function retainMapRasters(current: number, next: number): void {
  keepA = current
  keepB = next
  for (let id = 1; id <= 4; id++) {
    if (id === current || id === next) continue
    dropRaster(id)
  }
}

export function mapRasterBytes(): number {
  let bytes = 0
  for (let id = 1; id <= 4; id++) {
    const raster = rasters[id]
    if (raster) bytes += raster.canvas.width * raster.canvas.height * 4
  }
  return bytes
}

export function warmMapRaster(mapId: number, img: HTMLImageElement, cssW = 0): void {
  if (typeof document === 'undefined') return
  if (mapId !== keepA && mapId !== keepB) return
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (iw < 2 || ih < 2) return
  const cap = rasterCap(cssW)
  const scale = Math.min(1, cap / Math.max(iw, ih))
  const width = Math.max(1, Math.round(iw * scale))
  const height = Math.max(1, Math.round(ih * scale))
  const prev = rasters[mapId]
  if (prev && prev.canvas.width === width && prev.canvas.height === height) return
  if (prev) dropRaster(mapId)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d')
  if (!g) return
  g.drawImage(img, 0, 0, width, height)
  rasters[mapId] = { canvas, sx: width / iw, sy: height / ih }
}

export function drawMapImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, mapId: number, camX: number, camY: number, s: number, ox: number, oy: number, cssW: number, cssH: number): void {
  warmMapRaster(mapId, img, cssW)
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
  const phone = cssW <= 599
  const sharp = !raster || (!phone && s > raster.sx * 1.25)
  const src = sharp ? img : raster.canvas
  const kx = sharp ? 1 : raster.sx
  const ky = sharp ? 1 : raster.sy
  ctx.drawImage(src, (x0 + padX) * kx, (y0 + pad) * ky, (x1 - x0) * kx, (y1 - y0) * ky, ox + (x0 - camX) * s, oy + (y0 - camY) * s, (x1 - x0) * s, (y1 - y0) * s)
}

function rasterCap(cssW: number): number {
  const phone = cssW > 0 ? cssW <= 599 : typeof window !== 'undefined' && window.innerWidth <= 599
  return phone ? 2048 : 5120
}

function dropRaster(mapId: number): void {
  const raster = rasters[mapId]
  if (!raster) return
  raster.canvas.width = 0
  raster.canvas.height = 0
  rasters[mapId] = null
}
