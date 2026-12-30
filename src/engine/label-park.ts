import { screenToWorld, worldToScreen } from '../game/camera'
import { map2Water } from '../game/water-mask'
import type { World } from '../game/world'
import { countryOf, inCountry } from './label-poly'
import { hcmcOk, hitsNotes, inView, nearDanang } from './label-seat'

export type ParkItem = { x: number; y: number; hw: number; hh: number; lines: string[]; scale: number; ax?: number; ay?: number }

export function parkCities(placed: ParkItem[], w: World, cssW: number, cssH: number): void {
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (text !== 'DA NANG' && text !== 'ДАНАНГ') continue
    const blocked = placed.some((other) => other !== item && hits(item, other))
    const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
    if (!blocked && inView(item, cssW, cssH) && nearDanang(mid.x, mid.y) && (inCountry('vietnam', mid.x, mid.y) || map2Water(mid.x, mid.y))) continue
    parkDanang(item, w, cssW, cssH, placed)
  }
}

export function parkHcmc(placed: ParkItem[], w: World, cssW: number, cssH: number): void {
  const item = placed.find((row) => row.lines.join(' ').startsWith('HO CHI') || row.lines.join(' ') === 'ХОШИМИН')
  if (!item) return
  const clash = () => placed.some((other) => other !== item && Math.abs(item.x - other.x) < item.hw + other.hw + 2 && Math.abs(item.y - other.y) < item.hh + other.hh + 2)
  const mid0 = screenToWorld(w, item.x, item.y, cssW, cssH)
  if (!clash() && inView(item, cssW, cssH) && hcmcOk(mid0.x, mid0.y)) return
  const city = worldToScreen(w, 714, 633, cssW, cssH)
  let best = 1e9
  let bx = item.x
  let by = item.y
  let sea = false
  const seek = () => {
    for (let dy = -24; dy <= 48; dy += 2) {
      for (let dx = -8; dx <= 96; dx += 2) {
        item.x = city.x + dx
        item.y = city.y + dy
        if (!inView(item, cssW, cssH) || clash()) continue
        const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
        if (!hcmcOk(mid.x, mid.y)) continue
        const land = inCountry('vietnam', mid.x, mid.y)
        const dist = Math.hypot(dx, dy) + (land ? 0 : 10)
        if (dist < best) { best = dist; bx = item.x; by = item.y; sea = !land }
      }
    }
  }
  seek()
  if (best > 1e8) {
    const phil = placed.find((row) => row.lines.join(' ') === 'PHILIPPINES' || row.lines.join(' ') === 'ФИЛИППИНЫ')
    if (phil) {
      const ox = phil.x
      const oy = phil.y
      for (let dy = -48; dy <= 48 && best > 1e8; dy += 4) {
        for (let dx = -48; dx <= 48 && best > 1e8; dx += 4) {
          phil.x = ox + dx
          phil.y = oy + dy
          const mid = screenToWorld(w, phil.x, phil.y, cssW, cssH)
          if (!inView(phil, cssW, cssH) || !inCountry('philippines', mid.x, mid.y)) continue
          if (placed.some((other) => other !== phil && other !== item && Math.abs(phil.x - other.x) < phil.hw + other.hw + 2 && Math.abs(phil.y - other.y) < phil.hh + other.hh + 2)) continue
          seek()
        }
      }
      if (best > 1e8) { phil.x = ox; phil.y = oy }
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
  const clash = () => placed.some((other) => other !== item && Math.abs(item.x - other.x) < item.hw + other.hw + 2 && Math.abs(item.y - other.y) < item.hh + other.hh + 2)
  const mid0 = screenToWorld(w, item.x, item.y, cssW, cssH)
  if (!clash() && inView(item, cssW, cssH) && nearDanang(mid0.x, mid0.y) && (map2Water(mid0.x, mid0.y) || inCountry('vietnam', mid0.x, mid0.y))) return
  parkDanang(item, w, cssW, cssH, placed)
}

function parkDanang(item: ParkItem, w: World, cssW: number, cssH: number, placed: ParkItem[]): void {
  const city = worldToScreen(w, 748, 570, cssW, cssH)
  let best = 1e9
  let bx = item.x
  let by = item.y
  for (let dy = -28; dy <= 28; dy += 3) {
    for (let dx = 6; dx <= 48; dx += 3) {
      item.x = city.x + dx
      item.y = city.y + dy
      if (!inView(item, cssW, cssH)) continue
      const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
      if (!nearDanang(mid.x, mid.y) || !map2Water(mid.x, mid.y)) continue
      if (inCountry('cambodia', mid.x, mid.y) || inCountry('philippines', mid.x, mid.y)) continue
      const clash = placed.some((other) => other !== item && Math.abs(item.x - other.x) < item.hw + other.hw + 2 && Math.abs(item.y - other.y) < item.hh + other.hh + 2)
      const dist = Math.hypot(dx, dy) + (clash ? 80 : 0)
      if (dist < best) { best = dist; bx = item.x; by = item.y }
    }
  }
  item.x = bx
  item.y = by
  if (best < 1e9) { item.ax = city.x; item.ay = city.y }
}

export function clearNoteBand(placed: ParkItem[], w: World, cssW: number, cssH: number): void {
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (!hitsNotes(item, text, cssW, cssH)) continue
    const country = countryOf(text)
    const ox = item.x
    const oy = item.y
    let best = 1e9
    let bx = ox
    let by = oy
    if (country) {
      for (let dy = -24; dy <= 120; dy += 4) {
        for (let dx = -72; dx <= 72; dx += 4) {
          item.x = ox + dx
          item.y = oy + dy
          if (!inView(item, cssW, cssH) || hitsNotes(item, text, cssW, cssH)) continue
          const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
          if (!inCountry(country, mid.x, mid.y)) continue
          const dist = Math.hypot(dx, dy)
          if (dist < best) { best = dist; bx = item.x; by = item.y }
        }
      }
    }
    if (best < 1e9) { item.x = bx; item.y = by; continue }
    item.x = Math.max(item.hw + 3, Math.min(cssW - item.hw - 3, ox))
    item.y = Math.max(item.hh + 3, Math.min(cssH - item.hh - 3, 180 + item.hh + 6))
  }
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
  for (let dy = -48; dy <= 48; dy += 4) {
    for (let dx = -48; dx <= 48; dx += 4) {
      item.x = ox + dx
      item.y = oy + dy
      const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
      if (!inView(item, cssW, cssH) || !inCountry('philippines', mid.x, mid.y) || clash()) continue
      const dist = Math.hypot(dx, dy)
      if (dist < best) { best = dist; bx = item.x; by = item.y }
    }
  }
  item.x = bx
  item.y = by
}

function hits(a: ParkItem, b: ParkItem): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw + 8 && Math.abs(a.y - b.y) < a.hh + b.hh + 6
}
