import { isSwap, mapOf, type CamRect } from './maps'
import { restoreSeed } from './spawn'
import { balanceLive, noteView } from './view'
import { clampCam, clampSpacePlay, fillCanvas, fitTarget, fitView, phoneSpace, settledCam, shownCam } from './cam-fit'
import { swapEnds } from './cam-swap'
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
  outX: number
  outY: number
  outW: number
  outH: number
  outFit: number
}

export function createCam(): CamAnim {
  return { active: false, swap: false, t: 0, dur: 1.4, from: settledCam(1, 0, 0), to: settledCam(1, 0, 0), fromMap: 1, toMap: 1, fromLevel: 1, toLevel: 1, cover: 0, swapped: false, outX: 0, outY: 0, outW: 1, outH: 1, outFit: 0 }
}

export function easeCam(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t
  return x * x * (3 - 2 * x)
}

export function startCam(anim: CamAnim, fromLevel: number, toLevel: number, reduced: boolean): void {
  anim.active = true
  anim.swap = isSwap(fromLevel, toLevel)
  anim.t = 0
  anim.dur = reduced ? 0.2 : anim.swap ? 2.3 : 1.6
  anim.from = settledCam(fromLevel, 0, 0)
  anim.to = settledCam(toLevel, 0, 0)
  anim.fromMap = mapOf(fromLevel)
  anim.toMap = mapOf(toLevel)
  anim.fromLevel = fromLevel
  anim.toLevel = toLevel
  anim.cover = 0
  anim.swapped = false
  anim.outFit = 0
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
  syncCam(anim, w, cssW, cssH)
  const u = Math.min(1, anim.t / anim.dur)
  if (u >= 1) {
    anim.active = false
    anim.cover = 0
    w.mapId = anim.toMap
    applyCam(w, anim.toLevel, 0, cssW, cssH)
    balanceLive(w)
    return true
  }
  return false
}

export function syncCam(anim: CamAnim, w: World, cssW = 0, cssH = 0): void {
  const u = Math.min(1, anim.t / Math.max(0.001, anim.dur))
  const e = easeCam(u)
  if (anim.swap) {
    const ends = swapEnds(anim.fromLevel, anim.toLevel, cssW, cssH)
    anim.from = ends.from
    anim.to = ends.to
    anim.cover = u < 0.5 ? 0 : Math.max(0, 1 - (u - 0.5) / 0.34)
    if (u >= 0.5) {
      w.mapId = anim.toMap
      const t = easeCam((u - 0.5) / 0.5)
      if (anim.fromLevel === 6 && anim.toLevel === 7) lerpRect(w, zoomIn(ends.to, 0.88), ends.to, t)
      else lerpRect(w, ends.nest, ends.to, t)
    } else {
      w.mapId = anim.fromMap
      lerpRect(w, ends.from, ends.wide, easeCam(u / 0.5))
    }
  } else {
    const from = shownCam(anim.fromLevel, cssW, cssH)
    const to = shownCam(anim.toLevel, cssW, cssH)
    anim.from = from
    anim.to = to
    lerpRect(w, from, to, e)
    anim.cover = 0
  }
  w.fit = lerpFit(anim.fromLevel, anim.toLevel, e, cssW, cssH, w)
  if (anim.swap) {
    fillCanvas(w, cssW, cssH)
    if (u < 0.5) {
      anim.outX = w.camX
      anim.outY = w.camY
      anim.outW = w.camW
      anim.outH = w.camH
      anim.outFit = w.fit
    }
  } else {
    clampCam(w)
    if (!phoneSpace(cssW, cssH)) clampSpacePlay(w)
  }
  noteView(w, cssW, cssH)
}

export function applyCam(w: World, level: number, drift: number, cssW = 0, cssH = 0): void {
  const cam = settledCam(level, cssW, cssH)
  const resized = w.viewW !== cssW || w.viewH !== cssH
  applyRect(w, cam, 1 + Math.min(0.03, drift))
  fitView(w, cssW, cssH)
  clampCam(w)
  if (!phoneSpace(cssW, cssH)) clampSpacePlay(w)
  noteView(w, cssW, cssH)
  w.fit = fitTarget(level, cssW, cssH, w)
  if (resized) {
    restoreSeed(w)
    balanceLive(w)
  }
}

function applyRect(w: World, cam: CamRect, zoomOut: number): void {
  const cx = cam.x + cam.w / 2
  const cy = cam.y + cam.h / 2
  w.camW = cam.w * zoomOut
  w.camH = cam.h * zoomOut
  w.camX = cx - w.camW / 2
  w.camY = cy - w.camH / 2
}

function zoomIn(cam: CamRect, factor: number): CamRect {
  const w = cam.w * factor
  const h = cam.h * factor
  return { x: cam.x + (cam.w - w) / 2, y: cam.y + (cam.h - h) / 2, w, h }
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

export { fitTarget, fitView, clampCam, clampSpacePlay, fillCanvas } from './cam-fit'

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
