import { emptyRun, type SaveState } from './state'
import { syncStats } from './stats'
import { scheduleGolden } from './golden'
import { quotaOf } from './levels'
import { WEIGHT_EARLY_CAP, WEIGHT_EARLY_STEP, WEIGHT_LATE_STEP } from './prod-tune'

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
  { id: 'perkRecipes', bit: PERK_RECIPES, cost: 3 },
  { id: 'perkAuto', bit: PERK_AUTO, cost: 4 },
  { id: 'perkHeadstart', bit: PERK_HEADSTART, cost: 3 },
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

export function refreshPending(save: SaveState): void {
  save.meta.pendingWeights = pendingWeights(save)
}

export function canReboot(save: SaveState): boolean {
  if (pendingWeights(save) < 1) return false
  if (save.meta.won) return true
  return save.hasRun && save.run.level >= 6
}

export const WEIGHT_KNEE = 10
export const WEIGHT_STEP = 0.074
export const WEIGHT_STEP_LATE = 0.002

export function weightMult(weights: number): number {
  const n = Math.max(0, weights)
  if (n <= WEIGHT_KNEE) return 1 + WEIGHT_STEP * n
  return 1 + WEIGHT_STEP * WEIGHT_KNEE + WEIGHT_STEP_LATE * (n - WEIGHT_KNEE)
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
    save.run.keptRecipes = hasPerk(save.meta.perks, PERK_RECIPES) ? save.meta.keptRecipes : 0
    grantStarter(save.run)
    syncStats(save.run)
  }
  return true
}

export function grantStarter(run: SaveState['run']): void {
  if (!hasPerk(run.perks, PERK_STARTER) || run.level < 2) return
  run.upgrades[0] = Math.max(run.upgrades[0], 4)
  run.upgrades[1] = Math.max(run.upgrades[1], 2)
}

export function applyRunPrestige(save: SaveState, keptRecipes: number): void {
  const run = save.run
  run.weights = save.meta.weightsTotal
  run.perks = save.meta.perks
  save.meta.offlinePaid = 0
  save.meta.levelPlayMs = 0
  if (hasPerk(run.perks, PERK_HEADSTART)) {
    run.level = 2
    run.total += quotaOf(1)
  }
  grantStarter(run)
  run.keptRecipes = hasPerk(run.perks, PERK_RECIPES) ? keptRecipes >>> 0 : 0
  syncStats(run)
}

export function snapshotPrestige(save: SaveState): void {
  if (hasPerk(save.meta.perks, PERK_RECIPES)) {
    save.meta.keptRecipes = (save.run.recipes | save.meta.keptRecipes) >>> 0
  }
  refreshPending(save)
}

export function rebootRun(save: SaveState, now: number): number {
  if (pendingWeights(save) < 1) return 0
  snapshotPrestige(save)
  const gained = pendingWeights(save)
  save.meta.weights += gained
  save.meta.weightsTotal += gained
  save.meta.reboots++
  save.meta.won = 1
  save.meta.pendingWeights = 0
  const kept = save.meta.keptRecipes
  const buyMode = save.run.buyMode
  save.run = emptyRun(now)
  save.run.buyMode = buyMode
  applyRunPrestige(save, kept)
  scheduleGolden(save.run)
  save.hasRun = true
  return gained
}
