import { screenToWorld, worldToScreen } from '../game/camera'
import type { World } from '../game/world'
import { countryOf, inCountry } from './label-poly'
import { clearNoteBand, freeDanang, parkCities, parkHcmc, parkPhilippines } from './label-park'
import { hitsNotes, inView, islandClear, markOf, mostlyOff, nearCluster, partLabels, seatItem } from './label-seat'

type Item = { x: number; y: number; hw: number; hh: number; lines: string[]; bot: number; scale: number; baseHw?: number; baseHh?: number; ax?: number; ay?: number; top?: number; wx?: number; wy?: number; awx?: number; awy?: number }
type Mark = { x: number; y: number; en: string; ru: string }

const ISLAND = new Set(['Quần đảo Hoàng Sa', 'Quần đảo Trường Sa'])

export function settleMap2(placed: Item[], anchors: Mark[], w: World, cssW: number, cssH: number): void {
  for (let i = placed.length - 1; i >= 0; i--) {
    const text = placed[i].lines.join(' ')
    const country = countryOf(text)
    const mark = anchors.find((row) => row.en === text || row.ru === text || text.startsWith(row.en) || text.startsWith(row.ru))
    const home = mark ? worldToScreen(w, labelHome(mark, cssW).x, labelHome(mark, cssW).y, cssW, cssH) : null
    const off = home ? home.x < 0 || home.y < 0 || home.x > cssW || home.y > cssH : false
    if (country && off && mostlyOff(country, w, cssW, cssH)) placed.splice(i, 1)
  }
  for (const item of placed) pinItem(item, anchors, w, cssW, cssH)
  for (const item of placed) seatItem(item, anchors, w, cssW, cssH)
  clearNoteBand(placed, w, cssW, cssH)
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (ISLAND.has(text)) clearIsland(item, text, w, cssW, cssH)
  }
  parkCities(placed, w, cssW, cssH)
  parkPhilippines(placed, w, cssW, cssH)
  partLabels(placed, w, cssW, cssH)
  parkCities(placed, w, cssW, cssH)
  parkPhilippines(placed, w, cssW, cssH)
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (ISLAND.has(text)) clearIsland(item, text, w, cssW, cssH)
    item.scale = 1
    clampItem(item, cssW, cssH)
  }
  partLabels(placed, w, cssW, cssH)
  splitLaos(placed, w, cssW, cssH)
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (ISLAND.has(text)) clearIsland(item, text, w, cssW, cssH)
  }
  partLabels(placed, w, cssW, cssH)
  parkPhilippines(placed, w, cssW, cssH)
  parkHcmc(placed, w, cssW, cssH)
  parkPhilippines(placed, w, cssW, cssH)
  splitHanoi(placed, w, cssW, cssH)
  for (const item of placed) {
    const text = item.lines.join(' ')
    if (ISLAND.has(text)) clearIsland(item, text, w, cssW, cssH)
    clampItem(item, cssW, cssH)
  }
  freeDanang(placed, w, cssW, cssH)
  parkHcmc(placed, w, cssW, cssH)
  parkPhilippines(placed, w, cssW, cssH)
  clearNoteBand(placed, w, cssW, cssH)
  hideMongolia(placed, w, cssW, cssH)
}

export function labelHome(mark: Mark, cssW = 0): { x: number; y: number } {
  void cssW
  if (mark.en === 'MONGOLIA') return { x: 1216, y: 132 }
  if (mark.en === 'DA NANG') return { x: 748, y: 570 }
  if (mark.en === 'HO CHI MINH CITY') return { x: 714, y: 633 }
  if (mark.en === 'PHILIPPINES') return { x: 1002, y: 667 }
  if (mark.en === 'Quần đảo Trường Sa') return { x: 854, y: 682 }
  if (mark.en === 'Quần đảo Hoàng Sa') return { x: 848, y: 512 }
  return { x: mark.x, y: mark.y }
}

function pinItem(item: Item, anchors: Mark[], w: World, cssW: number, cssH: number): void {
  const text = item.lines.join(' ')
  const mark = markOf(text, anchors, w, cssW, cssH, item)
  if (!mark) return
  const home = labelHome(mark, cssW)
  const p = worldToScreen(w, home.x, home.y, cssW, cssH)
  item.x = p.x
  item.y = p.y
  item.scale = 1
  item.ax = undefined
  item.ay = undefined
  clampItem(item, cssW, cssH)
}

function clearIsland(item: Item, text: string, w: World, cssW: number, cssH: number): void {
  if (islandClear(item, text, w, cssW, cssH) && inView(item, cssW, cssH) && nearCluster(item, text, w, cssW, cssH)) return
  const home = worldToScreen(w, text.includes('Hoàng') ? 848 : 854, text.includes('Hoàng') ? 512 : 682, cssW, cssH)
  let best = 1e9
  let bx = item.x
  let by = item.y
  for (let radius = 0; radius <= 72; radius += 3) {
    for (let a = 0; a < 20; a++) {
      const ang = (a / 20) * Math.PI * 2
      item.x = home.x + Math.cos(ang) * radius
      item.y = home.y + Math.sin(ang) * radius
      if (!inView(item, cssW, cssH) || !islandClear(item, text, w, cssW, cssH) || !nearCluster(item, text, w, cssW, cssH)) continue
      if (radius < best) { best = radius; bx = item.x; by = item.y }
    }
    if (best < 1e9) break
  }
  item.x = bx
  item.y = by
}

function splitLaos(placed: Item[], w: World, cssW: number, cssH: number): void {
  const laos = placed.find((item) => item.lines.join(' ') === 'LAOS' || item.lines.join(' ') === 'ЛАОС')
  const hanoi = placed.find((item) => item.lines.join(' ') === 'HANOI' || item.lines.join(' ') === 'ХАНОЙ')
  if (!laos || !hanoi) return
  for (let step = 0; step < 16; step++) {
    if (Math.hypot(laos.x - hanoi.x, laos.y - hanoi.y) > laos.hw + hanoi.hw + 8) return
    laos.x -= 2
    hanoi.x += 2
    clampItem(laos, cssW, cssH)
    clampItem(hanoi, cssW, cssH)
    const laosMid = screenToWorld(w, laos.x, laos.y, cssW, cssH)
    const hanoiMid = screenToWorld(w, hanoi.x, hanoi.y, cssW, cssH)
    if (!inCountry('laos', laosMid.x, laosMid.y)) laos.x += 2
    if (!inCountry('vietnam', hanoiMid.x, hanoiMid.y)) hanoi.x -= 2
  }
}

function splitHanoi(placed: Item[], w: World, cssW: number, cssH: number): void {
  const hanoi = placed.find((item) => item.lines.join(' ') === 'HANOI' || item.lines.join(' ') === 'ХАНОЙ')
  const hoang = placed.find((item) => item.lines.join(' ').includes('Hoàng'))
  if (!hanoi || !hoang) return
  const clash = (a: Item, b: Item) => Math.abs(a.x - b.x) < a.hw + b.hw + 8 && Math.abs(a.y - b.y) < a.hh + b.hh + 6
  if (!clash(hanoi, hoang)) return
  const hx = hanoi.x
  const hy = hanoi.y
  for (let dy = -24; dy <= 24; dy += 2) {
    for (let dx = -24; dx <= 24; dx += 2) {
      hanoi.x = hx + dx
      hanoi.y = hy + dy
      clampItem(hanoi, cssW, cssH)
      const mid = screenToWorld(w, hanoi.x, hanoi.y, cssW, cssH)
      if (!inCountry('vietnam', mid.x, mid.y) || !inView(hanoi, cssW, cssH)) continue
      if (placed.some((other) => other !== hanoi && clash(hanoi, other))) continue
      return
    }
  }
  hanoi.x = hx
  hanoi.y = hy
  const ix = hoang.x
  const iy = hoang.y
  for (let radius = 3; radius <= 48; radius += 3) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2
      hoang.x = ix + Math.cos(ang) * radius
      hoang.y = iy + Math.sin(ang) * radius
      if (!inView(hoang, cssW, cssH) || !islandClear(hoang, 'Quần đảo Hoàng Sa', w, cssW, cssH) || !nearCluster(hoang, 'Quần đảo Hoàng Sa', w, cssW, cssH)) continue
      if (placed.some((other) => other !== hoang && clash(hoang, other))) continue
      return
    }
  }
  hoang.x = ix
  hoang.y = iy
}

export function pinWorld(placed: Item[], w: World, cssW: number, cssH: number): void {
  for (const item of placed) {
    const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
    item.wx = mid.x
    item.wy = mid.y
    if (item.ax == null || item.ay == null) continue
    const home = screenToWorld(w, item.ax, item.ay, cssW, cssH)
    item.awx = home.x
    item.awy = home.y
  }
}

export function stickMap2(placed: Item[], w: World, cssW: number, cssH: number): void {
  for (const item of placed) {
    if (item.wx == null || item.wy == null) continue
    const p = worldToScreen(w, item.wx, item.wy, cssW, cssH)
    item.x = p.x
    item.y = p.y
    if (item.awx == null || item.awy == null) continue
    const home = worldToScreen(w, item.awx, item.awy, cssW, cssH)
    item.ax = home.x
    item.ay = home.y
  }
}

function hideMongolia(placed: Item[], w: World, cssW: number, cssH: number): void {
  if (cssW <= 599) return
  for (let i = placed.length - 1; i >= 0; i--) {
    const text = placed[i].lines.join(' ')
    if (text !== 'MONGOLIA' && text !== 'МОНГОЛИЯ') continue
    const mid = screenToWorld(w, placed[i].x, placed[i].y, cssW, cssH)
    if (!inCountry('mongolia', mid.x, mid.y) || hitsNotes(placed[i], text, cssW, cssH)) placed.splice(i, 1)
  }
}

function clampItem(item: Item, cssW: number, cssH: number): void {
  item.x = Math.max(item.hw + 3, Math.min(cssW - item.hw - 3, item.x))
  item.y = Math.max(item.hh + 3, Math.min(cssH - item.hh - 3, item.y))
}
