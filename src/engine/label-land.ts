import { screenToWorld, worldToScreen } from '../game/camera'
import { map2Water } from '../game/water-mask'
import type { World } from '../game/world'

type Item = { x: number; y: number; hw: number; hh: number; scale: number }

export function fitPinLand(item: Item, text: string, w: World, cssW: number, cssH: number): void {
  for (let n = 0; n < 12; n++) {
    if (pinOnLand(item, w, cssW, cssH)) return
    const world = screenToWorld(w, item.x, item.y, cssW, cssH)
    const home = landMid(text, world.y)
    const p = worldToScreen(w, home, world.y, cssW, cssH)
    item.x += (p.x - item.x) * 0.5
    if (item.scale > 0.72) {
      const next = Math.max(0.72, item.scale - 0.04)
      const k = next / item.scale
      item.scale = next
      item.hw *= k
      item.hh *= k
    }
  }
}

export function pinOnLand(item: Item, w: World, cssW: number, cssH: number): boolean {
  const left = screenToWorld(w, item.x - item.hw + 2, item.y, cssW, cssH)
  const right = screenToWorld(w, item.x + item.hw - 2, item.y, cssW, cssH)
  const mid = screenToWorld(w, item.x, item.y, cssW, cssH)
  return !wet(mid.x, mid.y) && !wet(left.x, left.y) && !wet(right.x, right.y)
}

export function shrinkPins(pins: Item[], cssW: number, cssH: number): void {
  for (let n = 0; n < 8; n++) {
    let hit = false
    for (let i = 0; i < pins.length; i++) {
      for (let j = i + 1; j < pins.length; j++) {
        const a = pins[i]
        const b = pins[j]
        if (Math.abs(a.x - b.x) >= a.hw + b.hw + 6 || Math.abs(a.y - b.y) >= a.hh + b.hh + 4) continue
        hit = true
        shrink(a)
        shrink(b)
      }
    }
    if (!hit) break
  }
  void cssW
  void cssH
}

function shrink(item: Item): void {
  if (item.scale <= 0.72) return
  const next = Math.max(0.72, item.scale - 0.04)
  const k = next / item.scale
  item.scale = next
  item.hw *= k
  item.hh *= k
}

function landMid(text: string, y: number): number {
  const prefer = text === 'LAOS' || text === 'ЛАОС' ? 628 : text === 'THAILAND' || text === 'ТАИЛАНД' ? 632 : text === 'CAMBODIA' || text === 'КАМБОДЖА' ? 700 : text === 'HANOI' || text === 'ХАНОЙ' ? 698 : text === 'DA NANG' || text === 'ДАНАНГ' ? 714 : 718
  let x = prefer
  if (map2Water(x, y)) {
    for (let d = 1; d < 90; d++) {
      if (!map2Water(prefer + d, y)) { x = prefer + d; break }
      if (!map2Water(prefer - d, y)) { x = prefer - d; break }
    }
  }
  let x0 = x
  let x1 = x
  while (x0 > 500 && !map2Water(x0 - 1, y)) x0--
  while (x1 < 820 && !map2Water(x1 + 1, y)) x1++
  return (x0 + x1) / 2
}

function wet(x: number, y: number): boolean {
  return map2Water(x, y) || map2Water(x + 3, y) || map2Water(x - 3, y)
}
