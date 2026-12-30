import { mapPad, mapPadX } from '../game/maps'

type Raster = { canvas: HTMLCanvasElement; x0: number; y0: number; x1: number; y1: number; sx: number; sy: number }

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

export function mapDrawDensity(dpr: number): number {
  return Math.max(1, Math.min(2, dpr || 1))
}

export function plannedRasterDensity(dpr: number, cssW: number, cssH: number): number {
  const density = mapDrawDensity(dpr)
  const width = Math.max(1, cssW * density * 1.32)
  const height = Math.max(1, cssH * density * 1.32)
  const cap = 5120
  const longest = Math.max(width, height)
  if (longest <= cap) return density
  return density * cap / longest
}

export function warmMapRaster(mapId: number, img: HTMLImageElement, cssW = 0): void {
  if (typeof document === 'undefined') return
  if (mapId !== keepA && mapId !== keepB) return
  if ((img.naturalWidth || img.width) < 2 || (img.naturalHeight || img.height) < 2) return
  void cssW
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
  const dpr = typeof window === 'undefined' ? 1 : mapDrawDensity(window.devicePixelRatio || 1)
  const raster = ensureViewRaster(mapId, img, x0, y0, x1, y1, s, dpr, pad, padX, iw, ih, cssW, cssH)
  if (!raster) {
    ctx.drawImage(img, x0 + padX, y0 + pad, x1 - x0, y1 - y0, ox + (x0 - camX) * s, oy + (y0 - camY) * s, (x1 - x0) * s, (y1 - y0) * s)
    return
  }
  const sx = (x0 - raster.x0) * raster.sx
  const sy = (y0 - raster.y0) * raster.sy
  ctx.drawImage(raster.canvas, sx, sy, (x1 - x0) * raster.sx, (y1 - y0) * raster.sy, ox + (x0 - camX) * s, oy + (y0 - camY) * s, (x1 - x0) * s, (y1 - y0) * s)
}

function ensureViewRaster(mapId: number, img: HTMLImageElement, x0: number, y0: number, x1: number, y1: number, s: number, dpr: number, pad: number, padX: number, iw: number, ih: number, cssW: number, cssH: number): Raster | null {
  if (typeof document === 'undefined') return null
  if (mapId !== keepA && mapId !== keepB) return null
  const prev = rasters[mapId]
  const need = s * dpr
  if (prev && prev.x0 <= x0 + 0.5 && prev.y0 <= y0 + 0.5 && prev.x1 >= x1 - 0.5 && prev.y1 >= y1 - 0.5 && prev.sx >= need * 0.98 && prev.sy >= need * 0.98) return prev
  const mx = (x1 - x0) * 0.16
  const my = (y1 - y0) * 0.16
  const rx0 = Math.max(-padX, x0 - mx)
  const ry0 = Math.max(-pad, y0 - my)
  const rx1 = Math.min(iw - padX, x1 + mx)
  const ry1 = Math.min(ih - pad, y1 + my)
  const density = plannedRasterDensity(dpr, cssW, cssH)
  let scale = s * density
  let width = Math.max(1, Math.ceil((rx1 - rx0) * scale))
  let height = Math.max(1, Math.ceil((ry1 - ry0) * scale))
  const longest = Math.max(width, height)
  if (longest > 5120) {
    scale *= 5120 / longest
    width = Math.max(1, Math.ceil((rx1 - rx0) * scale))
    height = Math.max(1, Math.ceil((ry1 - ry0) * scale))
  }
  if (prev) dropRaster(mapId)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d')
  if (!g) return null
  g.drawImage(img, rx0 + padX, ry0 + pad, rx1 - rx0, ry1 - ry0, 0, 0, width, height)
  const raster = { canvas, x0: rx0, y0: ry0, x1: rx1, y1: ry1, sx: width / Math.max(0.001, rx1 - rx0), sy: height / Math.max(0.001, ry1 - ry0) }
  rasters[mapId] = raster
  return raster
}

function dropRaster(mapId: number): void {
  const raster = rasters[mapId]
  if (!raster) return
  raster.canvas.width = 0
  raster.canvas.height = 0
  rasters[mapId] = null
}
