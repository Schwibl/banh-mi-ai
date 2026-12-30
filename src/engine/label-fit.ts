import { screenToWorld, worldToScreen } from '../game/camera'
import { map2Water } from '../game/water-mask'
import type { World } from '../game/world'
import { coversIsland, islandShapes } from './label-island'
import { countryOf, inCountry } from './label-poly'

type Item = { x: number; y: number; hw: number; hh: number; lines: string[]; bot: number; scale: number; baseHw?: number; baseHh?: number }
type Mark = { x: number; y: number; en: string; ru: string }

const SEA = new Set(['EAST SEA', 'ВОСТОЧНОЕ МОРЕ', 'INDIAN OCEAN', 'ИНДИЙСКИЙ ОКЕАН', 'PACIFIC OCEAN', 'ТИХИЙ ОКЕАН'])
const ISLAND = new Set(['Quần đảo Hoàng Sa', 'Quần đảo Trường Sa'])

export function settleMap2(placed: Item[], anchors: Mark[], w: World, cssW: number, cssH: number): void {
  for (const item of placed) pinItem(item, anchors, w, cssW, cssH)
  for (const item of placed) fitBox(item, item.lines.join(' '), w, cssW, cssH)
  for (let pass = 0; pass < 8; pass++) {
    let moved = false
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        if (!overlaps(placed[i], placed[j])) continue
        if (nudgePair(placed[i], placed[j], w, cssW, cssH)) moved = true
      }
    }
    if (!moved) break
  }
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (ISLAND.has(text)) clearIsland(item, text, w, cssW, cssH)
    if (!boxOk(item, text, w, cssW, cssH)) pinItem(item, anchors, w, cssW, cssH)
    fitBox(item, text, w, cssW, cssH)
  }
}

export function labelHome(mark: Mark, cssW: number): { x: number; y: number } {
  if (mark.en === 'MONGOLIA') return cssW <= 599 ? { x: 1110, y: 142 } : { x: 1110, y: 142 }
  if (mark.en === 'DA NANG') return { x: 748, y: 570 }
  if (mark.en === 'HO CHI MINH CITY') return { x: 714, y: 633 }
  if (mark.en === 'PHILIPPINES') return { x: 1002, y: 667 }
  if (mark.en === 'Quần đảo Trường Sa') return { x: 854, y: 682 }
  if (mark.en === 'Quần đảo Hoàng Sa') return { x: 848, y: 512 }
  return { x: mark.x, y: mark.y }
}

function pinItem(item: Item, anchors: Mark[], w: World, cssW: number, cssH: number): void {
  const text = item.lines.join(' ')
  let mark: Mark | undefined
  let best = 1e9
  for (const row of anchors) {
    if (!(row.en === text || row.ru === text || text.startsWith(row.en) || text.startsWith(row.ru) || row.en.startsWith(text) || row.ru.startsWith(text))) continue
    const home = labelHome(row, cssW)
    const p = worldToScreen(w, home.x, home.y, cssW, cssH)
    const dist = Math.hypot(p.x - item.x, p.y - item.y)
    if (dist < best) { best = dist; mark = row }
  }
  if (!mark) return
  const home = labelHome(mark, cssW)
  const p = worldToScreen(w, home.x, home.y, cssW, cssH)
  item.x = p.x
  item.y = p.y
  item.scale = 1
  if (item.baseHw) item.hw = item.baseHw
  if (item.baseHh) item.hh = item.baseHh
  holdItem(item, text, w, cssW, cssH)
}

function nudgePair(a: Item, b: Item, w: World, cssW: number, cssH: number): boolean {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const horiz = Math.abs(dx) >= Math.abs(dy)
  const dir = horiz ? (dx < 0 ? -1 : 1) : (dy < 0 ? -1 : 1)
  const ax = a.x
  const ay = a.y
  const bx = b.x
  const by = b.y
  if (horiz) { a.x -= dir * 3; b.x += dir * 3 }
  else { a.y -= dir * 3; b.y += dir * 3 }
  holdItem(a, a.lines.join(' '), w, cssW, cssH)
  holdItem(b, b.lines.join(' '), w, cssW, cssH)
  const aOk = boxOk(a, a.lines.join(' '), w, cssW, cssH)
  const bOk = boxOk(b, b.lines.join(' '), w, cssW, cssH)
  if (aOk && bOk && (a.x !== ax || a.y !== ay || b.x !== bx || b.y !== by)) return true
  a.x = ax
  a.y = ay
  b.x = bx
  b.y = by
  return false
}

function clearIsland(item: Item, text: string, w: World, cssW: number, cssH: number): void {
  const shapes = islandShapes(text)
  if (!coversIsland(item, shapes, w, cssW, cssH) && boxOk(item, text, w, cssW, cssH)) return
  const ox = item.x
  const oy = item.y
  let best = 1e9
  let bx = ox
  let by = oy
  for (let radius = 2; radius <= 14; radius += 2) {
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2
      item.x = ox + Math.cos(ang) * radius
      item.y = oy + Math.sin(ang) * radius
      holdItem(item, text, w, cssW, cssH)
      if (coversIsland(item, shapes, w, cssW, cssH) || !boxOk(item, text, w, cssW, cssH)) continue
      const dist = Math.hypot(item.x - ox, item.y - oy)
      if (dist < best) { best = dist; bx = item.x; by = item.y }
    }
    if (best < 1e9) break
  }
  item.x = bx
  item.y = by
}

function fitBox(item: Item, text: string, w: World, cssW: number, cssH: number): void {
  if (!countryOf(text)) return
  if (boxOk(item, text, w, cssW, cssH)) return
  let lo = 0.46
  let hi = item.scale
  let best = 0.46
  for (let n = 0; n < 7; n++) {
    const mid = (lo + hi) / 2
    setScale(item, mid)
    if (boxOk(item, text, w, cssW, cssH)) {
      best = mid
      lo = mid
    } else hi = mid
  }
  setScale(item, best)
}

function setScale(item: Item, scale: number): void {
  const baseHw = item.baseHw || item.hw
  const baseHh = item.baseHh || item.hh
  item.scale = scale
  item.hw = baseHw * scale
  item.hh = baseHh * scale
}

function holdItem(item: Item, text: string, w: World, cssW: number, cssH: number): void {
  const x = Math.max(item.hw + 2, Math.min(cssW - item.hw - 2, item.x))
  const y = Math.max(item.hh + 2, Math.min(cssH - item.hh - 2, item.y))
  const ox = item.x
  const oy = item.y
  item.x = x
  item.y = y
  if ((x !== ox || y !== oy) && !boxOk(item, text, w, cssW, cssH)) {
    item.x = ox
    item.y = oy
  }
}

function boxOk(item: Item, text: string, w: World, cssW: number, cssH: number): boolean {
  const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
  const country = countryOf(text)
  if (country) {
    if (!inCountry(country, mid.x, mid.y)) return false
    return majority(item, w, cssW, cssH, (x, y) => inCountry(country, x, y))
  }
  if (SEA.has(text) || ISLAND.has(text) || text.includes('Hoàng') || text.includes('Trường') || text === 'Quần đảo') {
    if (inCountry('philippines', mid.x, mid.y)) return false
    if (!map2Water(mid.x, mid.y)) return false
    return majority(item, w, cssW, cssH, (x, y) => map2Water(x, y) && !inCountry('philippines', x, y))
  }
  return true
}

function majority(item: Item, w: World, cssW: number, cssH: number, ok: (x: number, y: number) => boolean): boolean {
  let hit = 0
  let total = 0
  for (let iy = -1; iy <= 1; iy++) {
    for (let ix = -2; ix <= 2; ix++) {
      const p = screenToWorld(w, item.x + ix * item.hw * 0.4, item.y + iy * item.hh * 0.45, cssW, cssH)
      total++
      if (ok(p.x, p.y)) hit++
    }
  }
  return hit * 2 > total
}

function overlaps(a: Item, b: Item): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw + 8 && Math.abs(a.y - b.y) < a.hh + b.hh + 6
}
