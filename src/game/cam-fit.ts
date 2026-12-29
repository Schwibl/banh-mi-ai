import { MAP1_H, MAP1_W } from './map1'
import { camOf, mapOf, mapView, padView, type CamRect } from './maps'
import type { World } from './world'

export function shownCam(level: number, cssW: number, cssH: number): CamRect {
  const cam = settledCam(level, cssW, cssH)
  const w = { camX: cam.x, camY: cam.y, camW: cam.w, camH: cam.h, mapId: mapOf(level) } as World
  fitView(w, cssW, cssH)
  clampCam(w)
  if (!phoneSpace(cssW, cssH)) clampSpacePlay(w)
  return { x: w.camX, y: w.camY, w: w.camW, h: w.camH }
}

export function settledCam(level: number, cssW: number, cssH: number): CamRect {
  const cam = { ...camOf(level) }
  const narrow = cssW > 0 && cssW <= 599
  if (level === 4 && cssW > 1 && cssH > 1) {
    if (narrow) {
      cam.x = 1835
      cam.w = 6365
      cam.h = cam.w * cssH / cssW
      cam.y = 2000 - cam.h / 2
    } else {
      cam.x = 20
      cam.w = MAP1_W - 40
      cam.h = cam.w * cssH / cssW
      cam.y = MAP1_H / 2 - cam.h / 2
    }
  }
  if (narrow && level === 7) {
    cam.x = 690
    cam.y = 168
    cam.w = 540
    cam.h = 520
    fitPhoneAspect(cam, cssW, cssH)
  }
  if (narrow && level === 9) fitPhoneAspect(cam, cssW, cssH)
  if (narrow && (level === 8 || level === 10) && cssH > 1) {
    const view = mapView(3)
    const aspect = cssW / cssH
    let width = view.w
    let height = width / aspect
    if (height > view.h) {
      height = view.h
      width = height * aspect
    }
    cam.w = width
    cam.h = height
    cam.x = view.x + (view.w - width) / 2
    cam.y = 450 - height / 2
    cam.y = Math.max(view.y, Math.min(view.y + view.h - height, cam.y))
  }
  return cam
}

export function fitView(w: World, cssW: number, cssH: number): void {
  if (cssW < 2 || cssH < 2) return
  if (cssW >= cssH) return
  if (w.camH <= w.camW * 1.05) return
  const view = mapView(w.mapId)
  const aspect = cssW / cssH
  let width = w.camW
  let height = w.camH
  if (width / height < aspect) width = height * aspect
  else height = width / aspect
  width = Math.min(view.w, width)
  height = Math.min(view.h, height)
  const cx = w.camX + w.camW / 2
  const cy = w.camY + w.camH / 2
  w.camW = width
  w.camH = height
  w.camX = Math.max(view.x, Math.min(view.x + view.w - width, cx - width / 2))
  w.camY = Math.max(view.y, Math.min(view.y + view.h - height, cy - height / 2))
}

export function clampCam(w: World): void {
  const view = mapView(w.mapId)
  if (w.camW > view.w) w.camW = view.w
  if (w.camH > view.h) w.camH = view.h
  w.camX = Math.max(view.x, Math.min(view.x + view.w - w.camW, w.camX))
  w.camY = Math.max(view.y, Math.min(view.y + view.h - w.camH, w.camY))
}

export function clampSpacePlay(w: World): void {
  if (w.mapId < 3) return
  const x = 14
  const y = 91
  const width = 1412
  const height = 794
  if (w.camW > width) w.camW = width
  if (w.camH > height) w.camH = height
  w.camX = Math.max(x, Math.min(x + width - w.camW, w.camX))
  w.camY = Math.max(y, Math.min(y + height - w.camH, w.camY))
}

export function phoneSpace(cssW: number, cssH: number): boolean {
  return cssW > 0 && cssW <= 599 && cssH > cssW
}

function fitPhoneAspect(cam: CamRect, cssW: number, cssH: number): void {
  if (cssW < 2 || cssH <= cssW) return
  const aspect = cssW / cssH
  const cx = cam.x + cam.w / 2
  const cy = cam.y + cam.h / 2
  if (cam.w / Math.max(1, cam.h) > aspect) cam.h = cam.w / aspect
  else cam.w = cam.h * aspect
  cam.x = cx - cam.w / 2
  cam.y = cy - cam.h / 2
}

export function fillCanvas(w: World, cssW: number, cssH: number): void {
  if (cssW < 2 || cssH < 2 || cssH <= cssW) return
  const cover = Math.max(cssW / Math.max(1, w.camW), cssH / Math.max(1, w.camH))
  const contain = Math.min(cssW / Math.max(1, w.camW), cssH / Math.max(1, w.camH))
  const scale = cover + (contain - cover) * Math.max(0, Math.min(1, w.fit))
  const cx = w.camX + w.camW / 2
  const cy = w.camY + w.camH / 2
  w.camW = cssW / Math.max(0.0001, scale)
  w.camH = cssH / Math.max(0.0001, scale)
  const view = padView(w.mapId)
  if (w.camW > view.w) {
    w.camW = view.w
    w.camH = w.camW * cssH / cssW
  }
  if (w.camH > view.h) {
    w.camH = view.h
    w.camW = Math.min(view.w, w.camH * cssW / cssH)
  }
  w.camX = cx - w.camW / 2
  w.camY = cy - w.camH / 2
  w.camX = Math.max(view.x, Math.min(view.x + view.w - w.camW, w.camX))
  w.camY = Math.max(view.y, Math.min(view.y + view.h - w.camH, w.camY))
}

export function fitTarget(level: number, cssW: number, cssH: number, w: World): number {
  const narrow = cssW > 0 && cssW <= 599
  if (level === 7) return narrow ? 1 : 0
  if (level === 8 || level === 10) return narrow ? 1 : 0
  if (level === 9) return narrow ? 1 : 0
  if (level === 4 || level === 6) return 0
  if (level >= 5) return 1
  const cover = Math.max(cssW / Math.max(1, w.camW), cssH / Math.max(1, w.camH))
  if (level === 2 && cssW >= 1000 && cssH / cover < w.camH - 12) return 1
  return 0
}
