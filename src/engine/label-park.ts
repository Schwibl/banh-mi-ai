import { screenToWorld, worldToScreen } from '../game/camera'
import { map2Water } from '../game/water-mask'
import type { World } from '../game/world'
import { countryBox, countryOf, inCountry } from './label-poly'
import { hcmcOk, hitsNotes, inView, nearDanang } from './label-seat'

export type ParkItem = { x: number; y: number; hw: number; hh: number; lines: string[]; scale: number; ax?: number; ay?: number; lineH?: number }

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
  if (!clash() && inView(item, cssW, cssH) && hcmcOk(mid0.x, mid0.y)) {
    if (inCountry('vietnam', mid0.x, mid0.y)) { item.ax = undefined; item.ay = undefined }
    return
  }
  const city = worldToScreen(w, 714, 633, cssW, cssH)
  let best = 1e9
  let bx = item.x
  let by = item.y
  let sea = false
  const seek = (landOnly: boolean) => {
    for (let dy = -36; dy <= 40; dy += 2) for (let dx = -36; dx <= 36; dx += 2) {
      item.x = city.x + dx
      item.y = city.y + dy
      if (!inView(item, cssW, cssH) || clash()) continue
      const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
      if (!hcmcOk(mid.x, mid.y)) continue
      const land = inCountry('vietnam', mid.x, mid.y)
      if (landOnly && !land) continue
      const dist = Math.hypot(dx, dy) + (land ? 0 : 12)
      if (dist < best) { best = dist; bx = item.x; by = item.y; sea = !land }
    }
    return best < 1e8
  }
  if (!seek(true) && !seek(false)) nudgeHcmc(placed, item, w, cssW, cssH, seek)
  if (best > 1e8) fitHcmc(item, cssW, seek)
  item.x = best < 1e9 ? bx : city.x
  item.y = best < 1e9 ? by : city.y
  if (best > 1e8) { item.ax = undefined; item.ay = undefined; sea = false }
  if (sea && best < 1e9) { item.ax = city.x; item.ay = city.y }
  else { item.ax = undefined; item.ay = undefined }
}

function nudgeHcmc(placed: ParkItem[], item: ParkItem, w: World, cssW: number, cssH: number, seek: (landOnly: boolean) => boolean): void {
  for (const row of placed) {
    const text = row.lines.join(' ')
    if (row === item || !(text === 'CAMBODIA' || text === 'КАМБОДЖА' || text === 'PHILIPPINES' || text === 'ФИЛИППИНЫ' || text.includes('Trường'))) continue
    const ox = row.x, oy = row.y, country = countryOf(text)
    for (let dy = -40; dy <= 40; dy += 4) for (let dx = -40; dx <= 40; dx += 4) {
      row.x = ox + dx
      row.y = oy + dy
      const mid = screenToWorld(w, row.x, row.y, cssW, cssH)
      if (!inView(row, cssW, cssH) || (country && !inCountry(country, mid.x, mid.y)) || (!country && !map2Water(mid.x, mid.y))) continue
      if (placed.some((other) => other !== row && other !== item && Math.abs(row.x - other.x) < row.hw + other.hw + 2 && Math.abs(row.y - other.y) < row.hh + other.hh + 2)) continue
      if (seek(true)) return
    }
    row.x = ox
    row.y = oy
  }
}

function fitHcmc(item: ParkItem, cssW: number, seek: (landOnly: boolean) => boolean): void {
  if (item.lines.join(' ') === 'HO CHI MINH CITY') {
    item.lines = ['HO CHI', 'MINH CITY']
    item.hw = Math.min(item.hw, cssW <= 599 ? 36 : 44)
    item.hh += cssW <= 599 ? 6.5 : 8
  }
  if (seek(true) || cssW <= 599) return
  item.scale = 12 / 15
  item.hw *= item.scale
  item.hh *= item.scale
  if (item.lineH) item.lineH *= item.scale
  seek(true)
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
    if (country) seatCountry(item, country, w, cssW, cssH, ox, oy, true, (dist, x, y) => { if (dist < best) { best = dist; bx = x; by = y } })
    if (best > 1e8 && country) seatCountry(item, country, w, cssW, cssH, ox, oy, false, (dist, x, y) => { if (dist < best) { best = dist; bx = x; by = y } })
    if (best < 1e9) { item.x = bx; item.y = by; continue }
    if (country) { item.x = ox; item.y = oy; continue }
    item.x = Math.max(item.hw + 3, Math.min(cssW - item.hw - 3, ox))
    item.y = Math.max(item.hh + 3, Math.min(cssH - item.hh - 3, 180 + item.hh + 6))
  }
}

function seatCountry(item: ParkItem, country: string, w: World, cssW: number, cssH: number, ox: number, oy: number, avoidNotes: boolean, take: (dist: number, x: number, y: number) => void): void {
  const box = country === 'mongolia' ? [1080, 100, 1240, 180] : countryBox(country)
  const step = country === 'korea' || country === 'mongolia' ? 3 : 6
  for (let y = box[1]; y <= box[3]; y += step) {
    for (let x = box[0]; x <= box[2]; x += step) {
      if (!inCountry(country, x, y)) continue
      const p = worldToScreen(w, x, y, cssW, cssH)
      item.x = p.x
      item.y = p.y
      if (!inView(item, cssW, cssH) || (avoidNotes && hitsNotes(item, item.lines.join(' '), cssW, cssH))) continue
      const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
      if (!inCountry(country, mid.x, mid.y)) continue
      take(Math.hypot(item.x - ox, item.y - oy), item.x, item.y)
    }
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

export function notesUp(): string {
  if (typeof document === 'undefined') return '0'
  return ['realizeNote', 'monoNote', 'aiLog'].map((id) => document.getElementById(id)?.hidden === false ? '1' : '0').join('')
}

export function hideCovered(placed: ParkItem[], w: World, cssW: number, cssH: number): void {
  if (cssW <= 599) return
  const notes = notesUp().includes('1')
  for (let i = placed.length - 1; i >= 0; i--) {
    const text = placed[i].lines.join(' ')
    if ((text === 'KOREA' || text === 'КОРЕЯ') && notes && hitsNotes(placed[i], text, cssW, cssH)) { placed.splice(i, 1); continue }
    if (text !== 'MONGOLIA' && text !== 'МОНГОЛИЯ') continue
    const mid = screenToWorld(w, placed[i].x, placed[i].y, cssW, cssH)
    if (!inCountry('mongolia', mid.x, mid.y) || hitsNotes(placed[i], text, cssW, cssH)) placed.splice(i, 1)
  }
}
