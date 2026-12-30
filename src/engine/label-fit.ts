import { screenToWorld, worldToScreen } from '../game/camera'
import { map2Water } from '../game/water-mask'
import type { World } from '../game/world'

type Item = { x: number; y: number; hw: number; hh: number; lines: string[]; bot: number }

const PIN = new Set(['HANOI', 'ХАНОЙ', 'CAMBODIA', 'КАМБОДЖА', 'DA NANG', 'ДАНАНГ', 'THAILAND', 'ТАИЛАНД', 'HO CHI MINH CITY', 'ХОШИМИН', 'MONGOLIA', 'МОНГОЛИЯ', 'KOREA', 'КОРЕЯ'])
const ISLAND = new Set(['Quần đảo Hoàng Sa', 'Quần đảo Trường Sa'])

export function settleMap2(placed: Item[], anchors: { x: number; y: number; en: string; ru: string }[], w: World, cssW: number, cssH: number): void {
  for (const item of placed) {
    const text = item.lines.join(' ')
    const island = ISLAND.has(text)
    if (!PIN.has(text) && !island) continue
    const mark = anchors.find((row) => row.en === text || row.ru === text)
    if (!mark) continue
    const home = worldToScreen(w, mark.x, mark.y, cssW, cssH)
    if (island || Math.hypot(item.x - home.x, item.y - home.y) > 28) {
      item.x = home.x
      item.y = home.y
    }
    if (!island) keepLand(item, text, w, cssW, cssH)
    item.x = Math.max(item.hw + 4, Math.min(cssW - item.hw - 4, item.x))
    item.y = Math.max(item.hh + 4, Math.min(cssH - item.hh - item.bot, item.y))
  }
}

function keepLand(item: Item, text: string, w: World, cssW: number, cssH: number): void {
  const world = screenToWorld(w, item.x, item.y, cssW, cssH)
  const hcmc = text === 'HO CHI MINH CITY' || text === 'ХОШИМИН'
  if (!wet(world.x, world.y) && (!hcmc || (world.x <= 736 && world.y <= 628))) return
  for (let step = 1; step <= 18; step++) {
    const nx = world.x - step * 2
    const ny = hcmc ? Math.min(world.y, 624) : world.y - (world.y > 620 ? step : 0)
    if (!wet(nx, ny) && (!hcmc || (nx <= 736 && ny <= 628))) {
      const p = worldToScreen(w, nx, ny, cssW, cssH)
      item.x = p.x
      item.y = p.y
      return
    }
  }
}

function wet(x: number, y: number): boolean {
  return map2Water(x, y) || map2Water(x + 6, y) || map2Water(x, y + 6) || map2Water(x - 6, y)
}
