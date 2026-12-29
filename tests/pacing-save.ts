import { buyRecipe, buyUpgrade } from '../src/game/buy'
import { targetOf } from '../src/game/levels'
import { RECIPES, recipeCost, recipeOwned } from '../src/game/recipes'
import { cloneRun, emptySave } from '../src/game/state'
import { clickPayoutBase } from '../src/game/stats'
import { bulkCost, UPGRADES, upgradeCost } from '../src/game/upgrades'

type Save = ReturnType<typeof emptySave>
type Item = { kind: 'recipe' | 'upgrade'; index: number; cost: number }

function liveGain(save: Save, cps: number): number {
  return save.run.autoBps + cps * clickPayoutBase(save.run)
}

function horizon(save: Save, cps: number, seconds: number): number {
  return save.run.total + liveGain(save, cps) * seconds
}

function nextClickRecipe(save: Save): Item | null {
  let best: Item | null = null
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.kind !== 'click' || r.unlock > save.run.level || recipeOwned(save.run.recipes, i)) continue
    const cost = recipeCost(save.run, i)
    if (!best || cost < best.cost) best = { kind: 'recipe', index: i, cost }
  }
  return best
}

function bestUpgrade(save: Save, budget: number, kind: 'click' | 'auto' | 'any'): Item | null {
  let best: Item | null = null
  let bestScore = -1
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (kind !== 'any' && u.kind !== kind) continue
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (cost > budget) continue
    const score = u.power / cost
    if (score > bestScore) {
      bestScore = score
      best = { kind: 'upgrade', index: i, cost }
    }
  }
  return best
}

function buyItem(save: Save, item: Item, now: number): void {
  if (item.kind === 'recipe') buyRecipe(save, item.index, now)
  else buyUpgrade(save, item.index, now, 0)
}

export function bestTen(save: Save, bestBuy: (save: Save, bias: number) => number): number {
  let bulk = -1
  let bulkScore = -1
  let tens = 0
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    if (save.run.upgrades[i] < 10) continue
    const n = Math.min(10, 255 - save.run.upgrades[i])
    if (n < 10) continue
    tens++
    const cost = bulkCost(u, save.run.upgrades[i], n)
    if (cost > save.run.total) continue
    const score = (n * u.power) / Math.max(1, cost)
    if (score > bulkScore) {
      bulkScore = score
      bulk = i
    }
  }
  if (bulk >= 0) return bulk
  if (tens > 0) {
    let best = -1
    let bestScore = -1
    for (let i = 0; i < UPGRADES.length; i++) {
      const u = UPGRADES[i]
      if (u.unlock > save.run.level || save.run.upgrades[i] >= 10) continue
      const cost = upgradeCost(u, save.run.upgrades[i])
      if (save.run.total < cost) continue
      const score = u.power / cost
      if (score > bestScore) {
        bestScore = score
        best = i
      }
    }
    return best
  }
  return bestBuy(save, 1)
}

function trialTen(save: Save, cps: number, index: number): number {
  const copy = emptySave(true)
  copy.run = cloneRun(save.run)
  const owned = copy.run.upgrades[index]
  const n = Math.min(10, 255 - owned)
  const cost = bulkCost(UPGRADES[index], owned, n)
  copy.run.total = Math.max(copy.run.total, cost)
  const before = liveGain(copy, cps)
  if (!buyUpgrade(copy, index, 0, 1)) return -1
  return liveGain(copy, cps) - before
}

export function saverTick(save: Save, now: number, cps: number, trialGain: (save: Save, cps: number, kind: 'recipe' | 'upgrade', index: number) => number, seconds = 10): void {
  const wait = Math.max(10, Math.min(30, seconds))
  const budget = horizon(save, cps, wait)
  let best: Item | null = null
  let bestScore = -1
  let ten = -1
  let tenScore = -1
  let tenCost = 0
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    const cost = recipeCost(save.run, i)
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i) || cost > budget) continue
    const gain = trialGain(save, cps, 'recipe', i)
    const score = Math.max(0, gain) / cost
    if (score > bestScore) {
      bestScore = score
      best = { kind: 'recipe', index: i, cost }
    }
  }
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (cost <= budget) {
      const gain = trialGain(save, cps, 'upgrade', i)
      const score = Math.max(0, gain) / cost
      if (score > bestScore) {
        bestScore = score
        best = { kind: 'upgrade', index: i, cost }
      }
    }
    const room = Math.min(10, 255 - save.run.upgrades[i])
    if (room < 10) continue
    const bulk = bulkCost(u, save.run.upgrades[i], 10)
    if (bulk > budget) continue
    const score = Math.max(0, trialTen(save, cps, i)) / bulk
    if (score > tenScore) {
      tenScore = score
      ten = i
      tenCost = bulk
    }
  }
  if (ten >= 0 && tenScore > bestScore) {
    if (tenCost > save.run.total) return
    buyUpgrade(save, ten, now, 1)
    return
  }
  if (!best || best.cost > save.run.total) return
  buyItem(save, best, now)
}

export function clickSaveTick(save: Save, now: number, cps: number): void {
  const recipe = nextClickRecipe(save)
  if (recipe && recipe.cost <= save.run.total) {
    buyItem(save, recipe, now)
    return
  }
  const gain = Math.max(1, liveGain(save, cps))
  if (recipe && recipe.cost - save.run.total <= gain * 20) return
  if (gain * 0.7 < targetOf(save.run.level)) {
    const up = bestUpgrade(save, save.run.total, 'click')
    if (up) buyItem(save, up, now)
    return
  }
  if (recipe) return
  const up = bestUpgrade(save, save.run.total, 'click')
  if (up) buyItem(save, up, now)
}
