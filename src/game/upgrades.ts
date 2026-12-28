export type UpgradeKind = 'click' | 'auto'

export type UpgradeDef = {
  id: string
  kind: UpgradeKind
  unlock: number
  power: number
  baseCost: number
  icon: string
}

export const UPGRADES: UpgradeDef[] = [
  { id: 'c1', kind: 'click', unlock: 1, power: 1, baseCost: 22, icon: 'c1-pate-knife' },
  { id: 'a1', kind: 'auto', unlock: 1, power: 1, baseCost: 30, icon: 'a1-plastic-stool-hawker' },
  { id: 'c2', kind: 'click', unlock: 2, power: 2, baseCost: 90, icon: 'c2-do-chua-pickles' },
  { id: 'a2', kind: 'auto', unlock: 2, power: 3, baseCost: 120, icon: 'a2-loudspeaker-cart' },
  { id: 'c3', kind: 'click', unlock: 3, power: 4, baseCost: 260, icon: 'c3-da-nang-chili-oil' },
  { id: 'a3', kind: 'auto', unlock: 3, power: 7, baseCost: 340, icon: 'a3-charcoal-brick-oven' },
  { id: 'a4', kind: 'auto', unlock: 4, power: 14, baseCost: 720, icon: 'a4-scooter-delivery-swarm' },
  { id: 'c4', kind: 'click', unlock: 5, power: 8, baseCost: 1100, icon: 'c4-banh-mi-que-press' },
  { id: 'a5', kind: 'auto', unlock: 6, power: 32, baseCost: 1800, icon: 'a5-automated-bakery-district' },
  { id: 'c5', kind: 'click', unlock: 7, power: 20, baseCost: 2600, icon: 'c5-mandatory-mayo-injector' },
  { id: 'a6', kind: 'auto', unlock: 8, power: 70, baseCost: 4000, icon: 'a6-orbital-baguette-forge' },
  { id: 'c6', kind: 'click', unlock: 9, power: 40, baseCost: 5600, icon: 'c6-quantum-crust-slicer' }
]

export function upgradeCost(def: UpgradeDef, owned: number): number {
  return Math.ceil(def.baseCost * Math.pow(1.42, owned))
}

export function unlockedUpgrades(level: number): UpgradeDef[] {
  return UPGRADES.filter((u) => u.unlock <= level)
}

export function upgradeIndex(id: string): number {
  return UPGRADES.findIndex((u) => u.id === id)
}
