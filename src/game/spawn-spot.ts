import { bodyGap, bodySpan, nearBody } from './fallen'
import { isFood, isRoadVehicle, ST_HIT, ST_LIVE } from './kinds'
import { landSpot, onWater } from './land'
import { TABLE_SPOTS, onTable } from './food'
import { MAP1_EAST_X0, MAP1_LANE_BOT, MAP1_LANE_LEFT, MAP1_LANE_RIGHT, MAP1_LANE_TOP, MAP1_SAND_X0, MAP1_STAND_X, MAP1_STAND_Y } from './map1'
import { DISTRICT_BOT, DISTRICT_LEFT, DISTRICT_RIGHT, DISTRICT_TOP } from './lanes'
import { inVisible, liveCap, visibleBox } from './view'
import type { World } from './world'

export function placeSpot(w: World, n: number, kind: number): { x: number; y: number; face: number } | null {
  if (w.level <= 1 || isFood(kind)) return tableSpot(w, n)
  if (w.mapId === 1 && isRoadVehicle(kind)) {
    const lane = n % 2
    const box = visibleBox(w)
    if (w.level === 4) return spreadRoad(w, n, box, lane, bankBias(w))
    const district = w.level >= 4 && box.x0 < DISTRICT_RIGHT && box.x1 > DISTRICT_LEFT && box.y0 < DISTRICT_BOT + 30 && box.y1 > DISTRICT_TOP - 30
    const y = district ? (lane ? DISTRICT_BOT : DISTRICT_TOP) : (lane ? MAP1_LANE_BOT : MAP1_LANE_TOP)
    const left = district ? DISTRICT_LEFT : MAP1_LANE_LEFT
    const right = district ? DISTRICT_RIGHT : MAP1_LANE_RIGHT
    const face = lane ? 1 : -1
    const prefer = Math.max(left, Math.min(right, box.x0 + 24 + ((n * 83 + w.count * 29) % Math.max(40, box.x1 - box.x0 - 48))))
    const x = clearLaneX(w, y, prefer, left, right)
    if (nearBody(w, x, y)) return null
    return { x, y, face }
  }
  const box = visibleBox(w)
  const bias = w.level === 4 ? bankBias(w) : 0
  const face = n % 2 ? -1 : 1
  let pick: { x: number; y: number; face: number } | null = null
  let pickD = -1
  for (let k = 0; k < 72; k++) {
    const spot = sampleSpot(w, box, n, k, bias)
    const jx = spot.x
    const jy = spot.y
    if (w.mapId === 2 && onWater(w.mapId, kind, jx, jy)) continue
    const p = landSpot(w.mapId, kind, jx, jy)
    if (!p || onWater(w.mapId, kind, p.x, p.y) || !inVisible(w, p.x, p.y) || spotBusy(w, p.x, p.y)) continue
    if (!nearBody(w, p.x, p.y)) return { x: p.x, y: p.y, face }
    const gap = bodyGap(w, p.x, p.y)
    if (gap > pickD) {
      pickD = gap
      pick = { x: p.x, y: p.y, face }
    }
  }
  const eastFirst = w.level === 4 && bankBias(w) >= 0
  for (let pass = 0; pass < 2; pass++) {
    const east = w.level === 4 && (pass === 0 ? eastFirst : !eastFirst)
    const x0 = east ? Math.max(box.x0 + 12, 4740) : box.x0 + 12
    const x1 = east ? Math.min(box.x1 - 12, 7320) : w.level === 4 ? Math.min(box.x1 - 12, 4120) : box.x1 - 12
    if (pass === 1 && w.level !== 4) break
    if (x1 - x0 < 40) continue
    for (let y = box.y0 + 12; y <= box.y1 - 12; y += 14) {
      for (let x = x0; x <= x1; x += 14) {
        if (w.mapId === 2 && onWater(w.mapId, kind, x, y)) continue
        const p = landSpot(w.mapId, kind, x, y)
        if (!p || onWater(w.mapId, kind, p.x, p.y) || !inVisible(w, p.x, p.y) || spotBusy(w, p.x, p.y) || nearBody(w, p.x, p.y)) continue
        return { x: p.x, y: p.y, face }
      }
    }
  }
  if (pick && bodyGap(w, pick.x, pick.y) >= bodySpan(w) * bodySpan(w)) return pick
  return null
}

function sampleSpot(w: World, box: { x0: number; y0: number; x1: number; y1: number }, n: number, k: number, bias: number): { x: number; y: number } {
  let x0 = box.x0
  let x1 = box.x1
  if (w.level === 4 && w.mapId === 1) {
    const east = eastPick(box, n * 17 + k * 13 + w.baked, bias)
    x0 = east ? Math.max(box.x0, 4740) : box.x0
    x1 = east ? Math.min(box.x1, 7320) : Math.min(box.x1, 4120)
    if (x1 - x0 < 40) {
      x0 = box.x0
      x1 = box.x1
    }
  }
  const spanX = Math.max(8, x1 - x0 - 20)
  const spanY = Math.max(8, box.y1 - box.y0 - 20)
  return {
    x: x0 + 10 + ((n * 47 + k * 67 + w.baked * 13) % spanX),
    y: box.y0 + 10 + ((n * 31 + k * 43 + w.count * 7) % spanY)
  }
}

function tableSpot(w: World, n: number): { x: number; y: number; face: number } | null {
  const count = TABLE_SPOTS.length / 2
  for (let k = 0; k < count; k++) {
    const i = (n + k) % count
    const x = TABLE_SPOTS[i * 2]
    const y = TABLE_SPOTS[i * 2 + 1]
    if (!onTable(x, y) || spotBusy(w, x, y) || !inVisible(w, x, y)) continue
    return { x, y, face: 1 }
  }
  const box = visibleBox(w)
  const x = Math.max(box.x0 + 8, Math.min(box.x1 - 8, MAP1_STAND_X - 40 + (n * 17) % 80))
  const y = Math.max(box.y0 + 8, Math.min(box.y1 - 8, MAP1_STAND_Y - 10 + (n * 13) % 50))
  if (onTable(x, y) && !spotBusy(w, x, y) && inVisible(w, x, y)) return { x, y, face: 1 }
  return { x: Math.max(box.x0 + 8, Math.min(box.x1 - 8, MAP1_STAND_X)), y: Math.max(box.y0 + 8, Math.min(box.y1 - 8, MAP1_STAND_Y + 20)), face: 1 }
}

function spreadRoad(w: World, n: number, box: { x0: number; y0: number; x1: number; y1: number }, lane: number, bias: number): { x: number; y: number; face: number } | null {
  const east = eastPick(box, n * 19 + w.baked, bias)
  return roadOn(w, n, box, lane, east) ?? roadOn(w, n, box, lane, !east)
}

function roadOn(w: World, n: number, box: { x0: number; y0: number; x1: number; y1: number }, lane: number, east: boolean): { x: number; y: number; face: number } | null {
  const y = east ? (lane ? 2555 : 1968) : (lane ? DISTRICT_BOT : DISTRICT_TOP)
  const left = east ? Math.max(box.x0 + 12, 4780) : Math.max(box.x0 + 12, DISTRICT_LEFT)
  const right = east ? Math.min(box.x1 - 12, 7080) : Math.min(box.x1 - 12, 4080)
  if (right - left < 40) return null
  const face = lane ? 1 : -1
  const prefer = left + ((n * 83 + w.count * 29) % Math.max(40, right - left))
  const x = clearLaneX(w, y, prefer, left, right)
  if (nearBody(w, x, y) || !inVisible(w, x, y)) return null
  return { x, y, face }
}

function eastPick(box: { x0: number; x1: number }, salt: number, bias: number): boolean {
  const westW = Math.max(0, Math.min(box.x1, 4120) - Math.max(box.x0, 1680))
  const eastW = Math.max(0, Math.min(box.x1, 7320) - Math.max(box.x0, 4740))
  if (eastW < 40) return false
  if (westW < 40) return true
  if (bias > 0) return true
  if (bias < 0) return false
  return ((salt % 1000) / 1000) < 0.5
}

function bankBias(w: World): number {
  const tally = bankLive(w)
  const want = Math.max(w.mobile ? 7 : 10, Math.round(liveCap(w) * 0.5))
  if (tally.east < want) return 1
  if (tally.live - tally.east < want) return -1
  return 0
}

function bankLive(w: World): { live: number; east: number } {
  let live = 0
  let east = 0
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
    live++
    if (w.x[i] >= MAP1_EAST_X0 && w.x[i] < MAP1_SAND_X0) east++
  }
  return { live, east }
}

function spotBusy(w: World, x: number, y: number): boolean {
  const gap = w.mapId === 1 ? 26 : 8
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] > 1) continue
    const dx = w.x[i] - x
    const dy = w.y[i] - y
    if (dx * dx + dy * dy < gap * gap) return true
  }
  return false
}

function clearLaneX(w: World, y: number, prefer: number, left: number, right: number): number {
  if (!laneBusy(w, y, prefer)) return prefer
  for (let d = 24; d <= 920; d += 24) {
    const hi = prefer + d
    const lo = prefer - d
    if (hi <= right && !laneBusy(w, y, hi)) return hi
    if (lo >= left && !laneBusy(w, y, lo)) return lo
  }
  for (let x = left; x <= right; x += 16) {
    if (!nearBody(w, x, y)) return x
  }
  return prefer
}

function laneBusy(w: World, y: number, x: number): boolean {
  for (let i = 0; i < w.count; i++) {
    if (!isRoadVehicle(w.kind[i]) || w.state[i] > 1) continue
    if (Math.abs(w.y[i] - y) > 10) continue
    if (Math.abs(w.x[i] - x) < 58) return true
  }
  return nearBody(w, x, y)
}
