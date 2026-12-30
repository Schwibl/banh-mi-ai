import { screenToWorld, worldToScreen } from '../game/camera'
import { map2Water } from '../game/water-mask'
import type { World } from '../game/world'
import { inCountry } from './label-poly'
import { inView, parkOffshore } from './label-seat'

export type ParkItem = { x: number; y: number; hw: number; hh: number; lines: string[]; scale: number; ax?: number; ay?: number }

export function parkCities(placed: ParkItem[], w: World, cssW: number, cssH: number): void {
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (text !== 'DA NANG' && text !== 'ДАНАНГ') continue
    const blocked = placed.some((other) => other !== item && hits(item, other))
    const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
    if (!blocked && inCountry('vietnam', mid.x, mid.y) && inView(item, cssW, cssH)) continue
    parkOffshore(item, 748, 570, true, w, cssW, cssH, placed)
  }
}

export function parkHcmc(placed: ParkItem[], w: World, cssW: number, cssH: number): void {
  const item = placed.find((row) => row.lines.join(' ').startsWith('HO CHI') || row.lines.join(' ') === 'ХОШИМИН')
  if (!item) return
  const clash = () => placed.some((other) => other !== item && hits(item, other))
  const mid0 = screenToWorld(w, item.x, item.y, cssW, cssH)
  if (!clash() && inView(item, cssW, cssH) && (inCountry('vietnam', mid0.x, mid0.y) || map2Water(mid0.x, mid0.y))) return
  const ox = item.x
  const oy = item.y
  const city = worldToScreen(w, 714, 633, cssW, cssH)
  let best = 1e9
  let bx = ox
  let by = oy
  let sea = false
  for (let y = item.hh + 4; y <= cssH - item.hh - 4; y += 3) {
    for (let x = item.hw + 4; x <= cssW - item.hw - 4; x += 3) {
      item.x = x
      item.y = y
      if (!inView(item, cssW, cssH) || clash()) continue
      const mid = screenToWorld(w, x, y, cssW, cssH)
      const land = inCountry('vietnam', mid.x, mid.y)
      const water = map2Water(mid.x, mid.y) && !inCountry('cambodia', mid.x, mid.y) && !inCountry('philippines', mid.x, mid.y)
      if (!land && !water) continue
      const dist = Math.hypot(x - city.x, y - city.y) + (land ? 0 : 18) + (x + 2 < city.x || y + 2 < city.y ? 24 : 0)
      if (dist < best) { best = dist; bx = x; by = y; sea = !land }
    }
  }
  item.x = bx
  item.y = by
  if (sea && best < 1e9) { item.ax = city.x; item.ay = city.y }
  else { item.ax = undefined; item.ay = undefined }
}

export function freeDanang(placed: ParkItem[], w: World, cssW: number, cssH: number): void {
  const item = placed.find((row) => row.lines.join(' ') === 'DA NANG' || row.lines.join(' ') === 'ДАНАНГ')
  if (!item) return
  const clash = () => placed.some((other) => other !== item && hits(item, other))
  const mid0 = screenToWorld(w, item.x, item.y, cssW, cssH)
  if (!clash() && inView(item, cssW, cssH) && (map2Water(mid0.x, mid0.y) || inCountry('vietnam', mid0.x, mid0.y))) return
  const ox = item.x
  const oy = item.y
  const city = worldToScreen(w, 748, 570, cssW, cssH)
  let best = 1e9
  let bx = ox
  let by = oy
  for (let y = item.hh + 4; y <= cssH - item.hh - 4; y += 3) {
    for (let x = item.hw + 4; x <= cssW - item.hw - 4; x += 3) {
      item.x = x
      item.y = y
      if (!inView(item, cssW, cssH) || clash()) continue
      const mid = screenToWorld(w, x, y, cssW, cssH)
      if (!map2Water(mid.x, mid.y) || inCountry('cambodia', mid.x, mid.y) || inCountry('philippines', mid.x, mid.y)) continue
      const dist = Math.hypot(x - ox, y - oy) + Math.hypot(x - city.x, y - city.y) * 0.15
      if (dist < best) { best = dist; bx = x; by = y }
    }
  }
  item.x = bx
  item.y = by
  if (best < 1e9) { item.ax = city.x; item.ay = city.y }
}

export function parkPhilippines(placed: ParkItem[], w: World, cssW: number, cssH: number): void {
  const item = placed.find((row) => row.lines.join(' ') === 'PHILIPPINES' || row.lines.join(' ') === 'ФИЛИППИНЫ')
  if (!item) return
  const clash = () => placed.some((other) => other !== item && hits(item, other))
  if (!clash() && inView(item, cssW, cssH)) return
  const ox = item.x
  const oy = item.y
  let best = 1e9
  let bx = ox
  let by = oy
  for (let y = item.hh + 4; y <= cssH - item.hh - 4; y += 3) {
    for (let x = item.hw + 4; x <= cssW - item.hw - 4; x += 3) {
      item.x = x
      item.y = y
      const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
      if (!inView(item, cssW, cssH) || !inCountry('philippines', mid.x, mid.y) || clash()) continue
      const dist = Math.hypot(x - ox, y - oy)
      if (dist < best) { best = dist; bx = item.x; by = item.y }
    }
  }
  item.x = bx
  item.y = by
}

function hits(a: ParkItem, b: ParkItem): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw + 8 && Math.abs(a.y - b.y) < a.hh + b.hh + 6
}
