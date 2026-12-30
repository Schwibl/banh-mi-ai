import { screenToWorld, worldToScreen } from '../game/camera'
import type { World } from '../game/world'
import { map2Water } from '../game/water-mask'
import { coversIsland, islandShapes } from './label-island'
import { countryBox, countryOf, inCountry } from './label-poly'
import { labelHome } from './label-fit'

export type SeatItem = { x: number; y: number; hw: number; hh: number; lines: string[]; scale: number; baseHw?: number; baseHh?: number; ax?: number; ay?: number; top?: number; bot?: number }
export type SeatMark = { x: number; y: number; en: string; ru: string }

export function seatItem(item: SeatItem, anchors: SeatMark[], w: World, cssW: number, cssH: number): void {
  const text = item.lines.join(' ')
  const country = countryOf(text)
  if (!country) return
  item.scale = 1
  const mark = markOf(text, anchors, w, cssW, cssH, item)
  if (!mark) return
  const home = labelHome(mark, cssW)
  const origin = worldToScreen(w, home.x, home.y, cssW, cssH)
  let best = -1
  let bx = item.x
  let by = item.y
  let bestDist = 1e9
  for (let dy = -48; dy <= 48; dy += 4) {
    for (let dx = -48; dx <= 48; dx += 4) {
      item.x = origin.x + dx
      item.y = origin.y + dy
      if (!inView(item, cssW, cssH)) continue
      const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
      if (!inCountry(country, mid.x, mid.y)) continue
      if (hitsNotes(item, text, cssW, cssH)) continue
      const share = shareOf(item, country, w, cssW, cssH)
      const dist = Math.hypot(item.x - origin.x, item.y - origin.y)
      if (share > best + 0.001 || (Math.abs(share - best) <= 0.001 && dist < bestDist)) {
        best = share
        bestDist = dist
        bx = item.x
        by = item.y
      }
    }
  }
  item.x = bx
  item.y = by
}

export function markOf(text: string, anchors: SeatMark[], w: World, cssW: number, cssH: number, item: SeatItem): SeatMark | undefined {
  let mark: SeatMark | undefined
  let best = 1e9
  for (const row of anchors) {
    if (!(row.en === text || row.ru === text || text.startsWith(row.en) || text.startsWith(row.ru) || row.en.startsWith(text) || row.ru.startsWith(text))) continue
    const home = labelHome(row, cssW)
    const p = worldToScreen(w, home.x, home.y, cssW, cssH)
    const dist = Math.hypot(p.x - item.x, p.y - item.y)
    if (dist < best) { best = dist; mark = row }
  }
  return mark
}

export function shareOf(item: SeatItem, country: string, w: World, cssW: number, cssH: number): number {
  let hit = 0
  let total = 0
  for (let iy = -1; iy <= 1; iy++) {
    for (let ix = -2; ix <= 2; ix++) {
      const p = screenToWorld(w, item.x + ix * item.hw * 0.4, item.y + iy * item.hh * 0.45, cssW, cssH)
      total++
      if (inCountry(country, p.x, p.y)) hit++
    }
  }
  return hit / total
}

export function partLabels(placed: SeatItem[], w: World, cssW: number, cssH: number): void {
  for (let pass = 0; pass < 10; pass++) {
    let moved = false
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        if (!hits(placed[i], placed[j])) continue
        if (freeLabel(placed, i, w, cssW, cssH) || freeLabel(placed, j, w, cssW, cssH)) moved = true
      }
    }
    if (!moved) break
  }
}

export function inView(item: SeatItem, cssW: number, cssH: number): boolean {
  return item.x - item.hw >= 3 && item.x + item.hw <= cssW - 3 && item.y - item.hh >= 3 && item.y + item.hh <= cssH - 3
}

let danangCoast = 0
let danangGap = 0

export function nearDanang(x: number, y: number): boolean {
  if (!danangCoast) {
    danangCoast = 764
    for (let cx = 748; cx < 900; cx += 1) if (!inCountry('vietnam', cx, 570) && map2Water(cx, 570)) { danangCoast = cx; break }
    let phil = 924
    for (let px = 860; px < 1100; px += 1) if (inCountry('philippines', px, 570)) { phil = px; break }
    danangGap = Math.max(8, phil - danangCoast)
  }
  return Math.hypot(x - danangCoast, y - 570) <= danangGap * 0.15 + 1.5
}

export function hcmcOk(x: number, y: number): boolean {
  if (x < 700 || y < 600 || y > 672 || inCountry('thailand', x, y) || inCountry('cambodia', x, y) || inCountry('philippines', x, y)) return false
  if (inCountry('vietnam', x, y)) return true
  if (!map2Water(x, y)) return false
  let coast = 734
  for (let cx = 700; cx < 800; cx += 1) if (!inCountry('vietnam', cx, y) && map2Water(cx, y)) { coast = cx; break }
  let phil = 912
  for (let px = Math.max(820, coast + 8); px < 1100; px += 1) if (inCountry('philippines', px, y)) { phil = px; break }
  const cap = Math.max(8, phil - coast) * 0.15 + 1.5
  if (x > coast + cap) return false
  for (let dy = -cap; dy <= cap; dy += 2) for (let dx = -cap; dx <= cap; dx += 2) if (Math.hypot(dx, dy) <= cap && inCountry('vietnam', x + dx, y + dy)) return true
  return false
}

export function hitsNotes(item: SeatItem, text: string, cssW: number, cssH: number): boolean {
  void text
  if (cssW <= 599 || cssH < 2) return false
  const half = Math.min(280, cssW / 2 - 8)
  return item.x + item.hw > cssW / 2 - half && item.x - item.hw < cssW / 2 + half && item.y - item.hh < 180
}

export function mostlyOff(country: string, w: World, cssW: number, cssH: number): boolean {
  const box = countryBox(country)
  let on = 0
  let all = 0
  for (let iy = 0; iy < 6; iy++) for (let ix = 0; ix < 8; ix++) {
    const x = Math.max(20, box[0]) + (Math.min(1400, box[2]) - Math.max(20, box[0])) * (ix + 0.5) / 8
    const y = Math.max(40, box[1]) + (Math.min(860, box[3]) - Math.max(40, box[1])) * (iy + 0.5) / 6
    if (!inCountry(country, x, y)) continue
    all++
    const p = worldToScreen(w, x, y, cssW, cssH)
    if (p.x >= 0 && p.x <= cssW && p.y >= 0 && p.y <= cssH) on++
  }
  return all > 0 && on * 2 < all
}

function freeLabel(placed: SeatItem[], index: number, w: World, cssW: number, cssH: number): boolean {
  const move = placed[index]
  const text = move.lines.join(' ')
  if (text.includes('Hoàng') || text.includes('Trường')) return false
  const ox = move.x, oy = move.y
  let best = 1e9, bx = ox, by = oy
  for (let dy = -64; dy <= 64; dy += 4) for (let dx = -64; dx <= 64; dx += 4) {
    move.x = ox + dx
    move.y = oy + dy
    if (!spotOk(move, w, cssW, cssH) || placed.some((other, n) => n !== index && hits(move, other))) continue
    const dist = Math.hypot(dx, dy)
    if (dist < best) { best = dist; bx = move.x; by = move.y }
  }
  move.x = bx
  move.y = by
  return best < 1e9
}

function spotOk(item: SeatItem, w: World, cssW: number, cssH: number): boolean {
  if (!inView(item, cssW, cssH)) return false
  const text = item.lines.join(' ')
  if (hitsNotes(item, text, cssW, cssH)) return false
  const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
  if (text === 'DA NANG' || text === 'ДАНАНГ') return nearDanang(mid.x, mid.y) && (inCountry('vietnam', mid.x, mid.y) || map2Water(mid.x, mid.y))
  if (text.startsWith('HO CHI') || text === 'ХОШИМИН') return hcmcOk(mid.x, mid.y)
  const country = countryOf(text)
  if (country) return inCountry(country, mid.x, mid.y)
  if (item.ax != null) return map2Water(mid.x, mid.y)
  if (text.includes('SEA') || text.includes('OCEAN') || text.includes('МОРЕ') || text.includes('ОКЕАН')) return map2Water(mid.x, mid.y) && !inCountry('philippines', mid.x, mid.y)
  return true
}

function hits(a: SeatItem, b: SeatItem): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw + 8 && Math.abs(a.y - b.y) < a.hh + b.hh + 6
}

export function nearCluster(item: SeatItem, text: string, w: World, cssW: number, cssH: number): boolean {
  const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
  const cx = text.includes('Hoàng') ? 828 : 854
  const cy = text.includes('Hoàng') ? 560 : 642
  return Math.hypot(mid.x - cx, mid.y - cy) < (text.includes('Hoàng') ? 90 : 48)
}

export function centerIn(item: SeatItem, text: string, w: World, cssW: number, cssH: number): boolean {
  if (item.ax != null) return true
  const country = countryOf(text)
  if (!country) return true
  const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
  return inCountry(country, mid.x, mid.y)
}

export function islandClear(item: SeatItem, text: string, w: World, cssW: number, cssH: number): boolean {
  const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
  return map2Water(mid.x, mid.y) && !inCountry('philippines', mid.x, mid.y) && !coversIsland(item, islandShapes(text), w, cssW, cssH)
}
