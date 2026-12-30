export type UpgradeKind = 'click' | 'auto'

export type UpgradeDef = {
  id: string
  kind: UpgradeKind
  unlock: number
  power: number
  baseCost: number
  icon: string
}

export const COST_GROWTH = 1.22

export const UPGRADES: UpgradeDef[] = [
  { id: 'c1', kind: 'click', unlock: 1, power: 1, baseCost: 245, icon: 'c1-pate-knife' },
  { id: 'a1', kind: 'auto', unlock: 1, power: 1, baseCost: 326, icon: 'a1-plastic-stool-hawker' },
  { id: 'c2', kind: 'click', unlock: 2, power: 2, baseCost: 943, icon: 'c2-do-chua-pickles' },
  { id: 'a2', kind: 'auto', unlock: 2, power: 3, baseCost: 1286, icon: 'a2-loudspeaker-cart' },
  { id: 'c3', kind: 'click', unlock: 3, power: 4, baseCost: 2799, icon: 'c3-da-nang-chili-oil' },
  { id: 'a3', kind: 'auto', unlock: 3, power: 7, baseCost: 3656, icon: 'a3-charcoal-brick-oven' },
  { id: 'a4', kind: 'auto', unlock: 4, power: 14, baseCost: 7768, icon: 'a4-scooter-delivery-swarm' },
  { id: 'c4', kind: 'click', unlock: 5, power: 8, baseCost: 12167, icon: 'c4-banh-mi-que-press' },
  { id: 'a5', kind: 'auto', unlock: 6, power: 32, baseCost: 19592, icon: 'a5-automated-bakery-district' },
  { id: 'c5', kind: 'click', unlock: 7, power: 20, baseCost: 28389, icon: 'c5-mandatory-mayo-injector' },
  { id: 'a6', kind: 'auto', unlock: 8, power: 70, baseCost: 22000, icon: 'a6-orbital-baguette-forge' },
  { id: 'c6', kind: 'click', unlock: 9, power: 64, baseCost: 31000, icon: 'c6-quantum-crust-slicer' }
]

export function upgradeCost(def: UpgradeDef, owned: number): number {
  return Math.ceil(def.baseCost * Math.pow(COST_GROWTH, owned))
}

export function bulkCost(def: UpgradeDef, owned: number, count: number): number {
  let sum = 0
  const n = Math.max(0, count | 0)
  for (let i = 0; i < n; i++) sum += upgradeCost(def, owned + i)
  return sum
}

export function maxAffordable(def: UpgradeDef, owned: number, total: number): number {
  let n = 0
  let spent = 0
  while (owned + n < 255) {
    const next = upgradeCost(def, owned + n)
    if (spent + next > total) break
    spent += next
    n++
  }
  return n
}

export function buyCount(mode: number, def: UpgradeDef, owned: number, total: number): number {
  if (mode === 2) return maxAffordable(def, owned, total)
  const want = mode === 1 ? 10 : 1
  const room = Math.max(0, 255 - owned)
  if (room <= 0) return 0
  if (mode === 1) return Math.min(want, room, maxAffordable(def, owned, total))
  return bulkCost(def, owned, 1) <= total ? 1 : 0
}

export function unlockedUpgrades(level: number): UpgradeDef[] {
  return UPGRADES.filter((u) => u.unlock <= level)
}

export function upgradeIndex(id: string): number {
  return UPGRADES.findIndex((u) => u.id === id)
}
