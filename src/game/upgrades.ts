export type UpgradeKind = 'click' | 'auto'

export type UpgradeDef = {
  id: string
  kind: UpgradeKind
  unlock: number
  power: number
  baseCost: number
  icon: string
}

function pow(base: number, exp: number): number {
  return Math.round(base * Math.pow(1.5, exp))
}

function cost(base: number, exp: number): number {
  return Math.round(base * Math.pow(1.7, exp))
}

export const UPGRADES: UpgradeDef[] = []

for (let i = 0; i < 20; i++) {
  UPGRADES.push({
    id: 'c' + (i + 1),
    kind: 'click',
    unlock: i + 1,
    power: Math.max(1, pow(1, i)),
    baseCost: Math.max(28, cost(28, i)),
    icon: i % 2 === 0 ? 'knife' : 'jar'
  })
  UPGRADES.push({
    id: 'a' + (i + 1),
    kind: 'auto',
    unlock: i + 1,
    power: Math.max(2, pow(2, i)),
    baseCost: Math.max(36, cost(36, i)),
    icon: i % 2 === 0 ? 'robot' : 'stove'
  })
}

export function upgradeCost(def: UpgradeDef, owned: number): number {
  return Math.ceil(def.baseCost * Math.pow(1.22, owned))
}

export function unlockedUpgrades(level: number): UpgradeDef[] {
  return UPGRADES.filter((u) => u.unlock <= level)
}
