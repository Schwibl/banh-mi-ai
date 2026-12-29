import { camOf, isSwap, mapOf, mapView, type CamRect } from './maps'
import { restoreSeed } from './spawn'
import { balanceLive, noteView } from './view'
import type { World } from './world'

export type CamAnim = {
  active: boolean
  swap: boolean
  t: number
  dur: number
  from: CamRect
  to: CamRect
  fromMap: number
  toMap: number
  fromLevel: number
  toLevel: number
  cover: number
  swapped: boolean
}

export function createCam(): CamAnim {
  return { active: false, swap: false, t: 0, dur: 1.4, from: camOf(1), to: camOf(1), fromMap: 1, toMap: 1, fromLevel: 1, toLevel: 1, cover: 0, swapped: false }
}

export function easeCam(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t
  return x * x * (3 - 2 * x)
}

export function startCam(anim: CamAnim, fromLevel: number, toLevel: number, reduced: boolean): void {
  anim.active = true
  anim.swap = isSwap(fromLevel, toLevel)
  anim.t = 0
  anim.dur = reduced ? 0.2 : anim.swap ? 1.8 : 1.6
  anim.from = camOf(fromLevel)
  anim.to = camOf(toLevel)
  anim.fromMap = mapOf(fromLevel)
  anim.toMap = mapOf(toLevel)
  anim.fromLevel = fromLevel
  anim.toLevel = toLevel
  anim.cover = 0
  anim.swapped = false
}

export function camProgress(anim: CamAnim): number {
  if (!anim.active || anim.dur <= 0) return 1
  return Math.min(1, anim.t / anim.dur)
}

export function swapReady(anim: CamAnim): boolean {
  return anim.swap && !anim.swapped && camProgress(anim) >= 0.5
}

export function stepCam(anim: CamAnim, w: World, dt: number, cssW = 0, cssH = 0): boolean {
  if (!anim.active) return false
  anim.t += dt
  const u = Math.min(1, anim.t / anim.dur)
  const e = easeCam(u)
  if (anim.swap) {
    anim.cover = u < 0.45 ? u / 0.45 : u > 0.55 ? (1 - u) / 0.45 : 1
    if (u >= 0.5) {
      w.mapId = anim.toMap
      applyRect(w, anim.to, 1)
    } else {
      w.mapId = anim.fromMap
      applyRect(w, anim.from, 1 + e * 0.2)
    }
  } else {
    lerpRect(w, anim.from, anim.to, e)
  }
  fitView(w, cssW, cssH)
  clampCam(w)
  noteView(w, cssW, cssH)
  w.fit = lerpFit(anim.fromLevel, anim.toLevel, e, cssW, cssH, w)
  if (u >= 1) {
    anim.active = false
    anim.cover = 0
    w.mapId = anim.toMap
    applyRect(w, anim.to, 1)
    fitView(w, cssW, cssH)
    clampCam(w)
    noteView(w, cssW, cssH)
    w.fit = fitTarget(anim.toLevel, cssW, cssH, w)
    balanceLive(w)
    return true
  }
  return false
}

export function applyCam(w: World, level: number, drift: number, cssW = 0, cssH = 0): void {
  const cam = camOf(level)
  const resized = w.viewW !== cssW || w.viewH !== cssH
  applyRect(w, cam, 1 + Math.min(0.03, drift))
  fitView(w, cssW, cssH)
  clampCam(w)
  noteView(w, cssW, cssH)
  w.fit = fitTarget(level, cssW, cssH, w)
  if (resized) {
    restoreSeed(w)
    balanceLive(w)
  }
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

function applyRect(w: World, cam: CamRect, zoomOut: number): void {
  const cx = cam.x + cam.w / 2
  const cy = cam.y + cam.h / 2
  w.camW = cam.w * zoomOut
  w.camH = cam.h * zoomOut
  w.camX = cx - w.camW / 2
  w.camY = cy - w.camH / 2
}

function lerpRect(w: World, a: CamRect, b: CamRect, t: number): void {
  const wdt = a.w * Math.pow(b.w / a.w, t)
  const hgt = a.h * Math.pow(b.h / a.h, t)
  const cx = a.x + a.w / 2 + (b.x + b.w / 2 - a.x - a.w / 2) * t
  const cy = a.y + a.h / 2 + (b.y + b.h / 2 - a.y - a.h / 2) * t
  w.camW = wdt
  w.camH = hgt
  w.camX = cx - wdt / 2
  w.camY = cy - hgt / 2
}

export function fullViewLevel(level: number): boolean {
  return level === 4 || level === 6 || level === 8 || level === 10
}

export function fitTarget(level: number, cssW: number, cssH: number, w: World): number {
  const narrow = cssW > 0 && cssW <= 599
  if (level === 8 || level === 10) return narrow ? 1 : 0
  if (level === 4 || level === 6) return 0
  if (level >= 5) return 1
  if (narrow && fullViewLevel(level)) return 1
  const cover = Math.max(cssW / Math.max(1, w.camW), cssH / Math.max(1, w.camH))
  if (level === 2 && cssW >= 1000 && cssH / cover < w.camH - 12) return 1
  return 0
}

function lerpFit(from: number, to: number, t: number, cssW: number, cssH: number, w: World): number {
  const a = fitTarget(from, cssW, cssH, w)
  const b = fitTarget(to, cssW, cssH, w)
  return a + (b - a) * t
}

export function camScale(w: World, cssW: number, cssH: number): number {
  const cover = Math.max(cssW / w.camW, cssH / w.camH)
  const contain = Math.min(cssW / w.camW, cssH / w.camH)
  return cover + (contain - cover) * Math.max(0, Math.min(1, w.fit))
}

export function worldToScreen(w: World, x: number, y: number, cssW: number, cssH: number): { x: number; y: number; s: number } {
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  return { x: ox + (x - w.camX) * s, y: oy + (y - w.camY) * s, s }
}

export function screenToWorld(w: World, sx: number, sy: number, cssW: number, cssH: number): { x: number; y: number } {
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  return { x: w.camX + (sx - ox) / s, y: w.camY + (sy - oy) / s }
}
