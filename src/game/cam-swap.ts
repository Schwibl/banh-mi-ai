import { mapOf, padView, type CamRect } from './maps'
import { fillCanvas, fitTarget, shownCam } from './cam-fit'
import type { World } from './world'

type Mark = { x: number; y: number; span: number }

const FIT_STUB = { camW: 1, camH: 1 } as World

function fitOf(level: number, cssW: number, cssH: number): number {
  return fitTarget(level, cssW, cssH, FIT_STUB)
}

function painted(cam: CamRect, mapId: number, cssW: number, cssH: number, fit: number): CamRect {
  const w = { camX: cam.x, camY: cam.y, camW: cam.w, camH: cam.h, mapId, fit } as World
  fillCanvas(w, cssW, cssH)
  return { x: w.camX, y: w.camY, w: w.camW, h: w.camH }
}

function scaleOf(cam: CamRect, cssW: number, cssH: number, fit: number): number {
  const width = Math.max(1, cssW)
  const height = Math.max(1, cssH)
  const cover = Math.max(width / Math.max(1, cam.w), height / Math.max(1, cam.h))
  const contain = Math.min(width / Math.max(1, cam.w), height / Math.max(1, cam.h))
  return cover + (contain - cover) * Math.max(0, Math.min(1, fit))
}

function markPx(cam: CamRect, mapId: number, mark: Mark, cssW: number, cssH: number, fit: number): number {
  return mark.span * scaleOf(painted(cam, mapId, cssW, cssH, fit), cssW, cssH, fit)
}

function centered(base: CamRect, factor: number, cx: number, cy: number): CamRect {
  const w = Math.max(8, base.w * factor)
  const h = Math.max(8, base.h * factor)
  return { x: cx - w / 2, y: cy - h / 2, w, h }
}

function clampPad(cam: CamRect, mapId: number): CamRect {
  const view = padView(mapId)
  let w = Math.min(cam.w, view.w)
  let h = Math.min(cam.h, view.h)
  if (cam.w > 0 && cam.h > 0) {
    const shrink = Math.min(w / cam.w, h / cam.h)
    w = cam.w * shrink
    h = cam.h * shrink
  }
  const x = Math.max(view.x, Math.min(view.x + view.w - w, cam.x + cam.w / 2 - w / 2))
  const y = Math.max(view.y, Math.min(view.y + view.h - h, cam.y + cam.h / 2 - h / 2))
  return { x, y, w, h }
}

function wideOf(from: CamRect, mark: Mark, mapId: number, floorPx: number, cssW: number, cssH: number, fit: number): CamRect {
  const view = padView(mapId)
  const room = Math.min(view.w / Math.max(1, from.w), view.h / Math.max(1, from.h))
  const cap = mapId === 1 ? 3.8 : mapId === 2 ? 3.1 : 3.2
  let factor = Math.max(1.7, Math.min(cap, room))
  let wide = clampPad(centered(from, factor, mark.x, mark.y), mapId)
  if (markPx(wide, mapId, mark, cssW, cssH, fit) >= floorPx) return wide
  let lo = 1
  let hi = factor
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2
    const cam = clampPad(centered(from, mid, mark.x, mark.y), mapId)
    if (markPx(cam, mapId, mark, cssW, cssH, fit) < floorPx) hi = mid
    else lo = mid
  }
  factor = Math.max(1, lo)
  wide = clampPad(centered(from, factor, mark.x, mark.y), mapId)
  return wide
}

function nestOf(to: CamRect, mark: Mark, mapId: number, targetPx: number, cssW: number, cssH: number, fit: number): CamRect {
  let lo = 0.16
  let hi = 8
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2
    const cam = clampPad(centered(to, mid, mark.x, mark.y), mapId)
    if (markPx(cam, mapId, mark, cssW, cssH, fit) > targetPx) lo = mid
    else hi = mid
  }
  return clampPad(centered(to, (lo + hi) / 2, mark.x, mark.y), mapId)
}

function pair(fromLevel: number): { out: Mark; inn: Mark } {
  if (fromLevel === 4) return { out: { x: 3190, y: 1926, span: 8160 }, inn: { x: 746, y: 562, span: 137 } }
  if (fromLevel === 6) return { out: { x: 705, y: 573, span: 168 }, inn: { x: 820, y: 440, span: 412 } }
  return { out: { x: 720, y: 450, span: 1180 }, inn: { x: 330, y: 620, span: 240 } }
}

export function swapEnds(fromLevel: number, toLevel: number, cssW: number, cssH: number): { from: CamRect; to: CamRect; wide: CamRect; nest: CamRect } {
  const from = shownCam(fromLevel, cssW, cssH)
  const to = shownCam(toLevel, cssW, cssH)
  if (fromLevel !== 4 && fromLevel !== 6 && fromLevel !== 8) return { from, to, wide: from, nest: to }
  const fit = (fitOf(fromLevel, cssW, cssH) + fitOf(toLevel, cssW, cssH)) / 2
  const marks = pair(fromLevel)
  const far = nestOf(to, marks.inn, mapOf(toLevel), 0, cssW, cssH, fit)
  const floorPx = markPx(far, mapOf(toLevel), marks.inn, cssW, cssH, fit)
  const wide = wideOf(from, marks.out, mapOf(fromLevel), floorPx, cssW, cssH, fit)
  const target = Math.max(floorPx, markPx(wide, mapOf(fromLevel), marks.out, cssW, cssH, fit))
  const nest = nestOf(to, marks.inn, mapOf(toLevel), target, cssW, cssH, fit)
  return { from, to, wide, nest }
}

export function swapMarkPx(fromLevel: number, cssW: number, cssH: number): { out: number; inn: number } {
  const ends = swapEnds(fromLevel, fromLevel + 1, cssW, cssH)
  const fit = (fitOf(fromLevel, cssW, cssH) + fitOf(fromLevel + 1, cssW, cssH)) / 2
  const marks = pair(fromLevel)
  return {
    out: markPx(ends.wide, mapOf(fromLevel), marks.out, cssW, cssH, fit),
    inn: markPx(ends.nest, mapOf(fromLevel + 1), marks.inn, cssW, cssH, fit)
  }
}
