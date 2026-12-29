import { emptyRun, type SaveState } from './state'
import { syncStats } from './stats'
import { scheduleGolden } from './golden'

export const PERK_STARTER = 1
export const PERK_GOLDEN = 2
export const PERK_RECIPES = 4
export const PERK_AUTO = 8
export const PERK_HEADSTART = 16
export const PERK_OFFLINE = 32

export type PerkDef = {
  id: string
  bit: number
  cost: number
}

export const PERKS: PerkDef[] = [
  { id: 'perkStarter', bit: PERK_STARTER, cost: 2 },
  { id: 'perkGolden', bit: PERK_GOLDEN, cost: 3 },
  { id: 'perkRecipes', bit: PERK_RECIPES, cost: 6 },
  { id: 'perkAuto', bit: PERK_AUTO, cost: 4 },
  { id: 'perkHeadstart', bit: PERK_HEADSTART, cost: 5 },
  { id: 'perkOffline', bit: PERK_OFFLINE, cost: 2 }
]

export function hasPerk(perks: number, bit: number): boolean {
  return (perks & bit) !== 0
}

export function weightsFromLifetime(lifetime: number): number {
  if (!Number.isFinite(lifetime) || lifetime <= 0) return 0
  return Math.floor(Math.sqrt(lifetime / 1e6) * 1.2)
}

export function pendingWeights(save: SaveState): number {
  return Math.max(0, weightsFromLifetime(save.meta.lifetime) - save.meta.weightsTotal)
}

export function canReboot(save: SaveState): boolean {
  if (save.meta.won) return true
  return save.hasRun && save.run.level >= 6
}

export function weightMult(weights: number): number {
  return 1 + 0.085 * Math.max(0, weights)
}

export function buyPerk(save: SaveState, bit: number): boolean {
  const perk = PERKS.find((p) => p.bit === bit)
  if (!perk) return false
  if (hasPerk(save.meta.perks, bit)) return false
  if (save.meta.weights < perk.cost) return false
  save.meta.weights -= perk.cost
  save.meta.perks |= bit
  if (save.hasRun) {
    save.run.perks = save.meta.perks
    syncStats(save.run)
  }
  return true
}

export function applyRunPrestige(save: SaveState, keptRecipes: number): void {
  const run = save.run
  run.weights = save.meta.weightsTotal
  run.perks = save.meta.perks
  if (hasPerk(run.perks, PERK_HEADSTART)) run.level = 2
  if (hasPerk(run.perks, PERK_STARTER)) {
    run.upgrades[0] = Math.max(run.upgrades[0], 1)
    run.upgrades[1] = Math.max(run.upgrades[1], 1)
  }
  if (hasPerk(run.perks, PERK_RECIPES)) run.recipes = keptRecipes >>> 0
  syncStats(run)
}

export function rebootRun(save: SaveState, now: number): number {
  const gained = pendingWeights(save)
  save.meta.weights += gained
  save.meta.weightsTotal += gained
  save.meta.reboots++
  save.meta.won = 1
  const kept = save.run.recipes
  const buyMode = save.run.buyMode
  save.run = emptyRun(now)
  save.run.buyMode = buyMode
  applyRunPrestige(save, kept)
  scheduleGolden(save.run)
  save.hasRun = true
  return gained
}
