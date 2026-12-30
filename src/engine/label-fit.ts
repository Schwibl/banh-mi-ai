import { screenToWorld, worldToScreen } from '../game/camera'
import { map2Water } from '../game/water-mask'
import type { World } from '../game/world'
import { clearIslandShapes } from './label-island'
import { fitPinLand, shrinkPins } from './label-land'

type Item = { x: number; y: number; hw: number; hh: number; lines: string[]; bot: number; scale: number }

const PIN = new Set(['HANOI', 'ХАНОЙ', 'CAMBODIA', 'КАМБОДЖА', 'DA NANG', 'ДАНАНГ', 'THAILAND', 'ТАИЛАНД', 'HO CHI MINH CITY', 'ХОШИМИН', 'LAOS', 'ЛАОС'])
const ISLAND = new Set(['Quần đảo Hoàng Sa', 'Quần đảo Trường Sa'])
const FLOOR = 0.84

export function settleMap2(placed: Item[], anchors: { x: number; y: number; en: string; ru: string }[], w: World, cssW: number, cssH: number): void {
  const islands: Item[] = []
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (!ISLAND.has(text)) continue
    pinIsland(item, text, anchors, w, cssW, cssH)
    islands.push(item)
  }
  const pins: Item[] = []
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (!PIN.has(text)) continue
    const mark = anchors.find((row) => row.en === text || row.ru === text)
    if (!mark) continue
    const home = worldToScreen(w, mark.x, mark.y, cssW, cssH)
    item.x = home.x
    item.y = home.y
    item.scale = 1
    clampItem(item, cssW, cssH)
    pins.push(item)
  }
  const order = ['HO CHI MINH CITY', 'ХОШИМИН', 'DA NANG', 'ДАНАНГ', 'HANOI', 'ХАНОЙ', 'CAMBODIA', 'КАМБОДЖА', 'THAILAND', 'ТАИЛАНД', 'LAOS', 'ЛАОС']
  pins.sort((a, b) => order.indexOf(a.lines.join(' ')) - order.indexOf(b.lines.join(' ')))
  const locked: Item[] = islands.slice()
  for (const item of pins) {
    placePin(item, item.lines.join(' '), w, cssW, cssH, locked)
    locked.push(item)
  }
  for (let pass = 0; pass < 12; pass++) {
    let moved = false
    for (let i = 0; i < pins.length; i++) {
      for (let j = i + 1; j < pins.length; j++) {
        if (!overlaps(pins[i], pins[j])) continue
        moved = true
        nudge(pins[i], pins[j], cssW, cssH)
        keepLand(pins[i], pins[i].lines.join(' '), w, cssW, cssH)
        keepLand(pins[j], pins[j].lines.join(' '), w, cssW, cssH)
      }
    }
    if (!moved) break
  }
  for (const item of pins) {
    if (item.scale < FLOOR) setScale(item, FLOOR)
    keepLand(item, item.lines.join(' '), w, cssW, cssH)
    fitPinLand(item, item.lines.join(' '), w, cssW, cssH)
    keepLand(item, item.lines.join(' '), w, cssW, cssH)
    clampItem(item, cssW, cssH)
  }
  shrinkPins(pins, cssW, cssH)
  for (const item of islands) {
    pinIsland(item, item.lines.join(' '), anchors, w, cssW, cssH)
    clearIslandShapes(item, item.lines.join(' '), w, cssW, cssH)
    clearPins(item, pins, cssW, cssH)
  }
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (ISLAND.has(text) || PIN.has(text)) continue
    clearIslands(item, islands, cssW, cssH)
  }
}

function pinIsland(item: Item, text: string, anchors: { x: number; y: number; en: string; ru: string }[], w: World, cssW: number, cssH: number): void {
  const mark = anchors.find((row) => row.en === text || row.ru === text)
  if (!mark) return
  const home = worldToScreen(w, mark.x, mark.y, cssW, cssH)
  item.x = home.x
  item.y = home.y
  item.scale = 1
  clampItem(item, cssW, cssH)
}

function clearPins(item: Item, pins: Item[], cssW: number, cssH: number): void {
  for (const pin of pins) {
    if (!overlaps(item, pin)) continue
    const dx = item.x - pin.x
    const dy = item.y - pin.y
    if (Math.abs(dx) >= Math.abs(dy)) item.x += dx < 0 ? -6 : 6
    else item.y += dy < 0 ? -6 : 6
    clampItem(item, cssW, cssH)
  }
}

function clearIslands(item: Item, islands: Item[], cssW: number, cssH: number): void {
  for (const island of islands) {
    if (!overlaps(item, island)) continue
    const dx = item.x - island.x
    const dy = item.y - island.y
    if (Math.abs(dx) >= Math.abs(dy)) item.x += dx < 0 ? -8 : 8
    else item.y += dy < 0 ? -8 : 8
    clampItem(item, cssW, cssH)
  }
}

function placePin(item: Item, text: string, w: World, cssW: number, cssH: number, locked: Item[]): void {
  const home = landHome(text)
  let bestX = item.x
  let bestY = item.y
  let best = 1e9
  for (let radius = 0; radius <= 56; radius += 4) {
    const steps = radius === 0 ? 1 : 16
    for (let a = 0; a < steps; a++) {
      const ang = (a / steps) * Math.PI * 2
      const wx = home.x + Math.cos(ang) * radius
      const wy = home.y + Math.sin(ang) * radius
      if (!homeOk(text, wx, wy)) continue
      const p = worldToScreen(w, wx, wy, cssW, cssH)
      item.x = p.x
      item.y = p.y
      clampItem(item, cssW, cssH)
      if (locked.some((other) => overlaps(item, other))) continue
      if (radius < best) {
        best = radius
        bestX = p.x
        bestY = p.y
      }
    }
    if (best < 1e9) break
  }
  item.x = bestX
  item.y = bestY
  clampItem(item, cssW, cssH)
}

function keepLand(item: Item, text: string, w: World, cssW: number, cssH: number): void {
  const world = screenToWorld(w, item.x, item.y, cssW, cssH)
  if (homeOk(text, world.x, world.y)) return
  const home = landHome(text)
  const p = worldToScreen(w, home.x, home.y, cssW, cssH)
  item.x = p.x
  item.y = p.y
  clampItem(item, cssW, cssH)
}

function homeOk(text: string, x: number, y: number): boolean {
  if (wet(x, y)) return false
  if (text === 'HANOI' || text === 'ХАНОЙ') return y >= 484 && y <= 512 && x >= 688 && x <= 710
  if (text === 'HO CHI MINH CITY' || text === 'ХОШИМИН') return x >= 704 && x <= 732 && y >= 616 && y <= 628
  if (text === 'THAILAND' || text === 'ТАИЛАНД') return x >= 620 && x <= 648 && y >= 538 && y <= 552
  if (text === 'CAMBODIA' || text === 'КАМБОДЖА') return x >= 684 && x <= 716 && y >= 584 && y <= 600
  if (text === 'DA NANG' || text === 'ДАНАНГ') return x >= 704 && x <= 722 && y >= 558 && y <= 574
  if (text === 'LAOS' || text === 'ЛАОС') return x >= 620 && x <= 644 && y >= 500 && y <= 522
  return true
}

function landHome(text: string): { x: number; y: number } {
  if (text === 'HANOI' || text === 'ХАНОЙ') return { x: 698, y: 496 }
  if (text === 'HO CHI MINH CITY' || text === 'ХОШИМИН') return { x: 718, y: 623 }
  if (text === 'THAILAND' || text === 'ТАИЛАНД') return { x: 632, y: 544 }
  if (text === 'CAMBODIA' || text === 'КАМБОДЖА') return { x: 700, y: 592 }
  if (text === 'DA NANG' || text === 'ДАНАНГ') return { x: 714, y: 566 }
  if (text === 'LAOS' || text === 'ЛАОС') return { x: 628, y: 518 }
  return { x: 700, y: 540 }
}

function nudge(a: Item, b: Item, cssW: number, cssH: number): void {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const horiz = Math.abs(dx) >= Math.abs(dy)
  const dir = horiz ? (dx < 0 ? -1 : 1) : (dy < 0 ? -1 : 1)
  if (horiz) { a.x -= dir * 4; b.x += dir * 4 }
  else { a.y -= dir * 4; b.y += dir * 4 }
  clampItem(a, cssW, cssH)
  clampItem(b, cssW, cssH)
}

function setScale(item: Item, scale: number): void {
  const k = scale / Math.max(0.01, item.scale)
  item.scale = scale
  item.hw *= k
  item.hh *= k
}

function overlaps(a: Item, b: Item): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw + 10 && Math.abs(a.y - b.y) < a.hh + b.hh + 8
}

function clampItem(item: Item, cssW: number, cssH: number): void {
  item.x = Math.max(item.hw + 4, Math.min(cssW - item.hw - 4, item.x))
  item.y = Math.max(item.hh + (cssW <= 599 ? 4 : 84), Math.min(cssH - item.hh - item.bot, item.y))
}

function wet(x: number, y: number): boolean {
  return map2Water(x, y) || map2Water(x + 4, y) || map2Water(x, y + 4) || map2Water(x - 4, y) || map2Water(x, y - 4)
}
