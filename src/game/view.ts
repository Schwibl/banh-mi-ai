import { camScale } from './camera'
import { spreadBanks } from './east-live'
import { spaceL4 } from './l4-space'
import { MAP1_EAST_X0, MAP1_SAND_X0 } from './map1'
import {
  K_BRIDGE, K_CITY, K_EARTH, K_FLAG, K_FORT, K_HOUSE, K_MOON, K_MOUNTAIN, K_PLANET, K_STAND, K_SUN, K_UMBRELLA,
  MAX_ENT, ST_GONE, ST_HIT, ST_IDLE, ST_LIVE, isPerson, isRoadVehicle, minLive
} from './kinds'
import { compactGone, type World } from './world'

export type ViewBox = { x0: number; y0: number; x1: number; y1: number }

export function noteView(w: World, cssW: number, cssH: number): void {
  w.viewW = cssW
  w.viewH = cssH
}

export function pointScale(viewW: number, viewH: number): number {
  if (viewW < 2 || viewH < 2) return 1
  const area = viewW * viewH
  const ref = 1044 * 651
  if (area >= ref) return 1
  return Math.min(1.12, Math.sqrt(ref / area))
}

export function visibleBox(w: World): ViewBox {
  if (w.viewW < 2 || w.viewH < 2) {
    return { x0: w.camX, y0: w.camY, x1: w.camX + w.camW, y1: w.camY + w.camH }
  }
  const s = camScale(w, w.viewW, w.viewH)
  const ox = (w.viewW - w.camW * s) / 2
  const oy = (w.viewH - w.camH * s) / 2
  const inset = 18
  const x0 = w.camX + (inset - ox) / s
  const y0 = w.camY + (inset - oy) / s
  const x1 = w.camX + (w.viewW - inset - ox) / s
  const y1 = w.camY + (w.viewH - inset - oy) / s
  return {
    x0: Math.max(w.camX, x0),
    y0: Math.max(w.camY, y0),
    x1: Math.min(w.camX + w.camW, x1),
    y1: Math.min(w.camY + w.camH, y1)
  }
}

export function inVisible(w: World, x: number, y: number): boolean {
  const box = visibleBox(w)
  return x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1
}

export function liveCap(w: World): number {
  const floor = minLive(w.level, w.mobile)
  if (w.viewW < 2 || w.viewH < 2) return 192
  const gap = w.viewW < 600 ? 52 : w.level === 4 ? 64 : 46
  const slots = Math.floor((w.viewW * w.viewH) / (gap * gap))
  const cap = Math.max(floor, slots)
  if (w.level === 4 && !w.mobile) return Math.min(cap, 25)
  if (w.level === 4 && w.mobile) return Math.min(Math.max(floor, 16), 18)
  return cap
}

export function pinnedTarget(kind: number): boolean {
  return kind === K_STAND || kind === K_BRIDGE || kind === K_EARTH || kind === K_MOON || kind === K_SUN || kind === K_PLANET || kind === K_CITY || kind === K_MOUNTAIN || kind === K_FLAG || kind === K_FORT
}

export function balanceLive(w: World): void {
  const cap = liveCap(w)
  const box = visibleBox(w)
  const cx = (box.x0 + box.x1) / 2
  const cy = (box.y0 + box.y1) / 2
  const live: number[] = []
  const idle: number[] = []
  for (let i = 0; i < w.count; i++) {
    const pin = pinnedTarget(w.kind[i])
    const st = w.state[i]
    if (st !== ST_LIVE && st !== ST_HIT && st !== ST_IDLE) continue
    if (pin) {
      if (st === ST_IDLE && inside(w, i, box, 0)) w.state[i] = ST_LIVE
      if (w.state[i] === ST_LIVE || w.state[i] === ST_HIT) live.push(i)
      continue
    }
    if ((st === ST_LIVE || st === ST_HIT) && !inside(w, i, box, -16)) {
      w.state[i] = ST_IDLE
      idle.push(i)
      continue
    }
    if (st === ST_IDLE) idle.push(i)
    else live.push(i)
  }
  live.sort((a, b) => rank(w, a, cx, cy) - rank(w, b, cx, cy))
  let kept = live.length
  while (kept > cap) {
    const drop = pickDrop(w, live)
    if (drop < 0) break
    w.state[live[drop]] = ST_IDLE
    idle.push(live[drop])
    live.splice(drop, 1)
    kept--
  }
  if (w.level !== 4) {
    idle.sort((a, b) => rank(w, a, cx, cy) - rank(w, b, cx, cy))
    for (const i of idle) {
      if (kept >= cap) break
      if (w.state[i] !== ST_IDLE || !inside(w, i, box, 16)) continue
      w.state[i] = ST_LIVE
      kept++
    }
  }
  spreadBanks(w, box, cap)
  spaceL4(w)
}

function pickDrop(w: World, live: number[]): number {
  if (w.level === 4) {
    const quota = eastQuota(w, live)
    for (let pass = 0; pass < 3; pass++) {
      for (let n = live.length - 1; n >= 0; n--) {
        const i = live[n]
        if (pinnedTarget(w.kind[i])) continue
        const east = (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) || (w.kind[i] === K_UMBRELLA && w.x[i] >= MAP1_EAST_X0)
        if (pass === 0 && east) continue
        if (pass === 1 && (!east || quotaNeed(w, i, quota))) continue
        if (pass === 2 && quotaNeed(w, i, quota)) continue
        return n
      }
    }
  }
  for (let n = live.length - 1; n >= 0; n--) {
    if (!pinnedTarget(w.kind[live[n]])) return n
  }
  return -1
}

function eastQuota(w: World, live: number[]): { east: number; house: number; person: number; ride: number; umbrella: number } {
  const quota = { east: 0, house: 0, person: 0, ride: 0, umbrella: 0 }
  for (const i of live) {
    if (w.kind[i] === K_UMBRELLA && w.x[i] >= MAP1_EAST_X0) quota.umbrella++
    if (w.x[i] < MAP1_EAST_X0 || w.x[i] >= MAP1_SAND_X0) continue
    quota.east++
    if (w.kind[i] === K_HOUSE) quota.house++
    if (isPerson(w.kind[i])) quota.person++
    if (isRoadVehicle(w.kind[i])) quota.ride++
  }
  return quota
}

function quotaNeed(w: World, i: number, quota: { east: number; house: number; person: number; ride: number; umbrella: number }): boolean {
  if (w.kind[i] === K_UMBRELLA && w.x[i] >= MAP1_EAST_X0 && quota.umbrella <= (w.mobile ? 0 : 1)) return true
  if (w.x[i] < MAP1_EAST_X0 || w.x[i] >= MAP1_SAND_X0) return false
  if (quota.east <= Math.max(w.mobile ? 7 : 10, Math.round(liveCap(w) * 0.5))) return true
  if (w.kind[i] === K_HOUSE && quota.house <= (w.mobile ? 2 : 4)) return true
  if (isPerson(w.kind[i]) && quota.person <= (w.mobile ? 1 : 3)) return true
  if (isRoadVehicle(w.kind[i]) && quota.ride <= (w.mobile ? 1 : 2)) return true
  return false
}

function inside(w: World, i: number, box: ViewBox, pad: number): boolean {
  return w.x[i] >= box.x0 + pad && w.x[i] <= box.x1 - pad && w.y[i] >= box.y0 + pad && w.y[i] <= box.y1 - pad
}

export function recycleIdle(w: World): void {
  if (w.count < MAX_ENT - 4) return
  const box = visibleBox(w)
  let freed = 0
  for (let i = 0; i < w.count && w.count - freed > MAX_ENT - 24; i++) {
    if (w.state[i] !== ST_IDLE) continue
    if (pinnedTarget(w.kind[i])) continue
    if (w.x[i] >= box.x0 && w.x[i] <= box.x1 && w.y[i] >= box.y0 && w.y[i] <= box.y1) continue
    w.state[i] = ST_GONE
    freed++
  }
  if (freed) compactGone(w)
}

function rank(w: World, i: number, cx: number, cy: number): number {
  if (pinnedTarget(w.kind[i])) return -1
  const dx = w.x[i] - cx
  const dy = w.y[i] - cy
  return dx * dx + dy * dy
}
