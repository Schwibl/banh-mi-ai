import { getMapImage, loadMapImage } from './maps'
import { drawMapClip, retainMapRasters } from './map-cache'
import { camScale } from '../game/camera'
import { mapPad, mapPadX } from '../game/maps'
import { MAP1_H, MAP1_SEA_X0, MAP1_W } from '../game/map1'
import type { CamAnim } from '../game/camera'

let sheet: HTMLCanvasElement | null = null

export function paintSwap(ctx: CanvasRenderingContext2D, anim: CamAnim, cssW: number, cssH: number): void {
  if (!anim.swap || anim.cover <= 0) return
  loadMapImage(anim.fromMap)
  retainMapRasters(anim.fromMap, anim.toMap)
  const img = getMapImage(anim.fromMap)
  if (!img) return
  const cam = { camX: anim.outX, camY: anim.outY, camW: anim.outW, camH: anim.outH, fit: anim.outFit, mapId: anim.fromMap }
  const s = camScale(cam as Parameters<typeof camScale>[0], cssW, cssH)
  const ox = (cssW - cam.camW * s) / 2
  const oy = (cssH - cam.camH * s) / 2
  const box = mapBox(img, cam.mapId, cam.camX, cam.camY, s, ox, oy, cssW, cssH)
  if (!box) return
  const layer = swapSheet(cssW, cssH)
  const g = layer.getContext('2d')
  if (!g) return
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, layer.width, layer.height)
  drawPadMap(g, img, cam.mapId, cam.camX, cam.camY, s, ox, oy, cssW, cssH)
  const fade = Math.max(48, Math.min(box.w, box.h) * 0.46)
  feather(g, box.x, box.y, box.w, box.h, fade)
  ctx.save()
  ctx.globalAlpha = Math.min(1, anim.cover)
  ctx.drawImage(layer, 0, 0, cssW, cssH)
  ctx.restore()
}

function swapSheet(cssW: number, cssH: number): HTMLCanvasElement {
  if (!sheet) sheet = document.createElement('canvas')
  const w = Math.max(1, Math.round(cssW))
  const h = Math.max(1, Math.round(cssH))
  if (sheet.width !== w || sheet.height !== h) {
    sheet.width = w
    sheet.height = h
  }
  return sheet
}

function feather(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fade: number): void {
  const fx = Math.min(fade, w / 2)
  const fy = Math.min(fade, h / 2)
  ctx.globalCompositeOperation = 'destination-in'
  const gx = ctx.createLinearGradient(x, 0, x + w, 0)
  gx.addColorStop(0, 'rgba(0,0,0,0)')
  gx.addColorStop(fx / Math.max(1, w), 'rgba(0,0,0,1)')
  gx.addColorStop(1 - fx / Math.max(1, w), 'rgba(0,0,0,1)')
  gx.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gx
  ctx.fillRect(x, y, w, h)
  const gy = ctx.createLinearGradient(0, y, 0, y + h)
  gy.addColorStop(0, 'rgba(0,0,0,0)')
  gy.addColorStop(fy / Math.max(1, h), 'rgba(0,0,0,1)')
  gy.addColorStop(1 - fy / Math.max(1, h), 'rgba(0,0,0,1)')
  gy.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gy
  ctx.fillRect(x, y, w, h)
  ctx.globalCompositeOperation = 'source-over'
}

function mapBox(img: HTMLImageElement, mapId: number, camX: number, camY: number, s: number, ox: number, oy: number, cssW: number, cssH: number): { x: number; y: number; w: number; h: number } | null {
  const pad = mapPad(mapId)
  const padX = mapPadX(mapId)
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  const land = mapId === 1
  const x0 = Math.max(land ? 0 : -padX, camX + (0 - ox) / s)
  const y0 = Math.max(land ? 0 : -pad, camY + (0 - oy) / s)
  const x1 = Math.min(land ? Math.min(MAP1_SEA_X0, MAP1_W) : iw - padX, camX + (cssW - ox) / s)
  const y1 = Math.min(land ? MAP1_H : ih - pad, camY + (cssH - oy) / s)
  if (x1 <= x0 || y1 <= y0) return null
  return { x: ox + (x0 - camX) * s, y: oy + (y0 - camY) * s, w: (x1 - x0) * s, h: (y1 - y0) * s }
}

function drawPadMap(ctx: CanvasRenderingContext2D, img: HTMLImageElement, mapId: number, camX: number, camY: number, s: number, ox: number, oy: number, cssW: number, cssH: number): void {
  const box = mapBox(img, mapId, camX, camY, s, ox, oy, cssW, cssH)
  if (!box) return
  const x0 = (box.x - ox) / s + camX
  const y0 = (box.y - oy) / s + camY
  drawMapClip(ctx, img, mapId, camX, camY, s, ox, oy, x0, y0, x0 + box.w / s, y0 + box.h / s)
}
