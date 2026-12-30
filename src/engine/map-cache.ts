import { camScale } from '../game/camera'
import { mapPad, mapPadX } from '../game/maps'

type Raster = { canvas: HTMLCanvasElement; x0: number; y0: number; x1: number; y1: number; sx: number; sy: number }
type Job = Raster & { mapId: number; g: CanvasRenderingContext2D; row: number; img: HTMLImageElement; pad: number; padX: number }

const rasters: (Raster | null)[] = [null, null, null, null, null]
const ahead: (Raster | null)[] = [null, null, null, null, null]
let keepA = 1
let keepB = 2
let job: Job | null = null
let lastCam = ''
let moving = 0

export function retainMapRasters(current: number, next: number): void {
  keepA = current
  keepB = next
  for (let id = 1; id <= 4; id++) if (id !== current && id !== next) { dropSlot(rasters, id); dropAhead(id) }
  if (job && job.mapId !== keepA && job.mapId !== keepB) dropJob()
}

export function mapRasterBytes(): number {
  let bytes = job ? job.canvas.width * job.canvas.height * 4 : 0
  for (let id = 1; id <= 4; id++) {
    if (rasters[id]) bytes += rasters[id]!.canvas.width * rasters[id]!.canvas.height * 4
    if (ahead[id]) bytes += ahead[id]!.canvas.width * ahead[id]!.canvas.height * 4
  }
  return bytes
}

export function mapDrawDensity(dpr: number): number {
  return Math.max(1, Math.min(2, dpr || 1))
}

export function plannedRasterDensity(dpr: number, cssW: number, cssH: number): number {
  const density = mapDrawDensity(dpr)
  const longest = Math.max(1, cssW * density * 1.32, cssH * density * 1.32)
  return longest <= 5120 ? density : density * 5120 / longest
}

export function warmMapRaster(mapId: number, img: HTMLImageElement, camX: number, camY: number, camW: number, camH: number, fit: number, cssW: number, cssH: number): void {
  if (job || ahead[mapId]) return
  const cam = { camX, camY, camW, camH, fit }
  const s = camScale(cam as Parameters<typeof camScale>[0], cssW, cssH)
  const ox = (cssW - camW * s) / 2
  const oy = (cssH - camH * s) / 2
  const pad = mapPad(mapId)
  const padX = mapPadX(mapId)
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  const x0 = Math.max(-padX, camX + (0 - ox) / s)
  const y0 = Math.max(-pad, camY + (0 - oy) / s)
  const x1 = Math.min(iw - padX, camX + (cssW - ox) / s)
  const y1 = Math.min(ih - pad, camY + (cssH - oy) / s)
  if (x1 <= x0 || y1 <= y0) return
  const prev = rasters[mapId]
  const dpr = typeof window === 'undefined' ? 1 : mapDrawDensity(window.devicePixelRatio || 1)
  if (prev && covers(prev, x0, y0, x1, y1) && prev.sx >= s * dpr * 0.96 && prev.sy >= s * dpr * 0.96) return
  startJob(mapId, img, x0, y0, x1, y1, s, dpr, pad, padX, iw, ih, cssW, cssH)
}

export function stepMapRaster(): void {
  stepJob(1)
}

export function drawMapClip(ctx: CanvasRenderingContext2D, img: HTMLImageElement, mapId: number, camX: number, camY: number, s: number, ox: number, oy: number, x0: number, y0: number, x1: number, y1: number): void {
  const raster = pickRaster(mapId, x0, y0, x1, y1, s)
  if (raster) {
    drawRaster(ctx, raster, x0, y0, x1, y1, camX, camY, s, ox, oy)
    return
  }
  const pad = mapPad(mapId)
  const padX = mapPadX(mapId)
  ctx.drawImage(img, x0 + padX, y0 + pad, x1 - x0, y1 - y0, ox + (x0 - camX) * s, oy + (y0 - camY) * s, (x1 - x0) * s, (y1 - y0) * s)
}

export function drawMapImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, mapId: number, camX: number, camY: number, s: number, ox: number, oy: number, cssW: number, cssH: number): void {
  const pad = mapPad(mapId)
  const padX = mapPadX(mapId)
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  const x0 = Math.max(-padX, camX + (0 - ox) / s)
  const y0 = Math.max(-pad, camY + (0 - oy) / s)
  const x1 = Math.min(iw - padX, camX + (cssW - ox) / s)
  const y1 = Math.min(ih - pad, camY + (cssH - oy) / s)
  if (x1 <= x0 || y1 <= y0) return
  const key = mapId + ':' + camX.toFixed(0) + ':' + camY.toFixed(0) + ':' + s.toFixed(2) + ':' + cssW + 'x' + cssH
  if (key !== lastCam) moving = 4
  else if (moving > 0) moving--
  lastCam = key
  const dpr = typeof window === 'undefined' ? 1 : mapDrawDensity(window.devicePixelRatio || 1)
  const need = s * dpr
  const prev = rasters[mapId]
  const sharp = !!(prev && covers(prev, x0, y0, x1, y1) && prev.sx >= need * 0.96 && prev.sy >= need * 0.96)
  if (!moving && !sharp && !job) startJob(mapId, img, x0, y0, x1, y1, s, dpr, pad, padX, iw, ih, cssW, cssH)
  if (!moving) stepJob(3)
  const raster = pickRaster(mapId, x0, y0, x1, y1, s)
  if (raster) {
    drawRaster(ctx, raster, x0, y0, x1, y1, camX, camY, s, ox, oy)
    return
  }
  ctx.drawImage(img, x0 + padX, y0 + pad, x1 - x0, y1 - y0, ox + (x0 - camX) * s, oy + (y0 - camY) * s, (x1 - x0) * s, (y1 - y0) * s)
}

function pickRaster(mapId: number, x0: number, y0: number, x1: number, y1: number, s: number): Raster | null {
  const dpr = typeof window === 'undefined' ? 1 : mapDrawDensity(window.devicePixelRatio || 1)
  const need = s * dpr * 0.96
  const ready = ahead[mapId]
  if (ready && covers(ready, x0, y0, x1, y1) && ready.sx >= need && ready.sy >= need) {
    if (rasters[mapId]) dropSlot(rasters, mapId)
    rasters[mapId] = ready
    ahead[mapId] = null
  }
  const raster = rasters[mapId]
  if (raster && covers(raster, x0, y0, x1, y1)) return raster
  if (ready && covers(ready, x0, y0, x1, y1)) return ready
  return null
}

function drawRaster(ctx: CanvasRenderingContext2D, raster: Raster, x0: number, y0: number, x1: number, y1: number, camX: number, camY: number, s: number, ox: number, oy: number): void {
  const cx0 = Math.max(x0, raster.x0)
  const cy0 = Math.max(y0, raster.y0)
  const cx1 = Math.min(x1, raster.x1)
  const cy1 = Math.min(y1, raster.y1)
  if (cx1 <= cx0 || cy1 <= cy0) return
  ctx.drawImage(raster.canvas, (cx0 - raster.x0) * raster.sx, (cy0 - raster.y0) * raster.sy, (cx1 - cx0) * raster.sx, (cy1 - cy0) * raster.sy, ox + (cx0 - camX) * s, oy + (cy0 - camY) * s, (cx1 - cx0) * s, (cy1 - cy0) * s)
}

function covers(raster: Raster, x0: number, y0: number, x1: number, y1: number): boolean {
  return raster.x0 <= x0 + 0.5 && raster.y0 <= y0 + 0.5 && raster.x1 >= x1 - 0.5 && raster.y1 >= y1 - 0.5
}

function startJob(mapId: number, img: HTMLImageElement, x0: number, y0: number, x1: number, y1: number, s: number, dpr: number, pad: number, padX: number, iw: number, ih: number, cssW: number, cssH: number): void {
  if (typeof document === 'undefined' || job || (mapId !== keepA && mapId !== keepB)) return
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
  if (Math.max(width, height) > 5120) {
    scale *= 5120 / Math.max(width, height)
    width = Math.max(1, Math.ceil((rx1 - rx0) * scale))
    height = Math.max(1, Math.ceil((ry1 - ry0) * scale))
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d')
  if (!g) return
  job = { canvas, g, row: 0, img, pad, padX, mapId, x0: rx0, y0: ry0, x1: rx1, y1: ry1, sx: width / Math.max(0.001, rx1 - rx0), sy: height / Math.max(0.001, ry1 - ry0) }
}

function stepJob(bands: number): void {
  if (!job) return
  const started = typeof performance === 'undefined' ? 0 : performance.now()
  for (let n = 0; n < bands && job; n++) {
    if (started && performance.now() - started > 4) return
    const yb = Math.min(job.canvas.height, job.row + 96)
    const srcY = job.y0 + job.row / Math.max(0.001, job.sy)
    const srcH = (yb - job.row) / Math.max(0.001, job.sy)
    job.g.drawImage(job.img, job.x0 + job.padX, srcY + job.pad, job.x1 - job.x0, srcH, 0, job.row, job.canvas.width, yb - job.row)
    job.row = yb
    if (job.row < job.canvas.height) continue
    const next = { canvas: job.canvas, x0: job.x0, y0: job.y0, x1: job.x1, y1: job.y1, sx: job.sx, sy: job.sy }
    if (rasters[job.mapId]) {
      if (ahead[job.mapId]) dropAhead(job.mapId)
      ahead[job.mapId] = next
    } else rasters[job.mapId] = next
    job = null
  }
}

function dropAhead(mapId: number): void {
  dropSlot(ahead, mapId)
}

function dropSlot(slots: (Raster | null)[], mapId: number): void {
  const raster = slots[mapId]
  if (!raster) return
  raster.canvas.width = 0
  raster.canvas.height = 0
  slots[mapId] = null
}

function dropJob(): void {
  if (!job) return
  job.canvas.width = 0
  job.canvas.height = 0
  job = null
}
