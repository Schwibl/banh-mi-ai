import { buyRecipe, buyUpgrade } from '../src/game/buy'
import { RECIPES, recipeOwned } from '../src/game/recipes'
import { cloneRun, emptySave } from '../src/game/state'
import { clickPayoutBase, syncStats } from '../src/game/stats'
import { UPGRADES, upgradeCost } from '../src/game/upgrades'

type Save = ReturnType<typeof emptySave>
type Item = { kind: 'recipe' | 'upgrade'; index: number; cost: number }

function liveGain(save: Save, cps: number): number {
  return save.run.autoBps + cps * clickPayoutBase(save.run)
}

function waitCap(seconds: number): number {
  return Math.max(10, Math.min(20, seconds))
}

function horizon(save: Save, cps: number, seconds: number): number {
  return save.run.total + liveGain(save, cps) * waitCap(seconds)
}

function cloneSave(save: Save): Save {
  return {
    lang: save.lang,
    reduced: save.reduced,
    name: save.name,
    achievements: save.achievements,
    hasRun: save.hasRun,
    run: cloneRun(save.run),
    scores: save.scores,
    migrated: save.migrated,
    meta: save.meta
  }
}

export function trialGain(save: Save, cps: number, kind: 'recipe' | 'upgrade', index: number): number {
  const copy = cloneSave(save)
  const before = liveGain(copy, cps)
  const cost = kind === 'recipe' ? RECIPES[index].cost : upgradeCost(UPGRADES[index], copy.run.upgrades[index])
  if (copy.run.total < cost) copy.run.total = cost
  if (kind === 'recipe') {
    if (!buyRecipe(copy, index, 0)) return -1
  } else if (!buyUpgrade(copy, index, 0, 0)) return -1
  syncStats(copy.run)
  return liveGain(copy, cps) - before
}

function nextClickRecipe(save: Save): Item | null {
  let best: Item | null = null
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.kind !== 'click' || r.unlock > save.run.level || recipeOwned(save.run.recipes, i)) continue
    if (!best || r.cost < best.cost) best = { kind: 'recipe', index: i, cost: r.cost }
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

export function saverTick(save: Save, now: number, cps: number, seconds = 10): void {
  const budget = horizon(save, cps, seconds)
  let best: Item | null = null
  let bestScore = -1
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i) || r.cost > budget) continue
    const gain = trialGain(save, cps, 'recipe', i)
    const score = Math.max(0, gain) / r.cost
    if (score > bestScore) {
      bestScore = score
      best = { kind: 'recipe', index: i, cost: r.cost }
    }
  }
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (cost > budget) continue
    const gain = trialGain(save, cps, 'upgrade', i)
    const score = Math.max(0, gain) / cost
    if (score > bestScore) {
      bestScore = score
      best = { kind: 'upgrade', index: i, cost }
    }
  }
  if (!best || best.cost > save.run.total) return
  buyItem(save, best, now)
}

function recipeWait(save: Save, recipe: Item, cps: number): number {
  const gain = Math.max(1, liveGain(save, cps))
  return Math.max(0, recipe.cost - save.run.total) / gain
}

function bestRecipeCut(save: Save, recipe: Item, cps: number, budget: number): Item | null {
  const before = recipeWait(save, recipe, cps)
  let best: Item | null = null
  let bestWait = before
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (cost > budget) continue
    const copy = cloneSave(save)
    copy.run.total -= cost
    copy.run.upgrades[i]++
    syncStats(copy.run)
    const wait = recipeWait(copy, recipe, cps)
    if (wait + 0.05 < bestWait) {
      bestWait = wait
      best = { kind: 'upgrade', index: i, cost }
    }
  }
  return best
}

export function clickSaveTick(save: Save, now: number, cps: number): void {
  const recipe = nextClickRecipe(save)
  if (recipe && recipe.cost <= save.run.total) {
    buyItem(save, recipe, now)
    return
  }
  if (recipe) {
    const wait = recipeWait(save, recipe, cps)
    const cap = waitCap(20)
    const budget = wait <= cap ? Math.max(0, save.run.total - Math.max(0, recipe.cost - liveGain(save, cps) * cap)) : save.run.total
    const up = bestRecipeCut(save, recipe, cps, budget)
    if (up) {
      buyItem(save, up, now)
      return
    }
    if (wait <= cap) return
  }
  const up = bestUpgrade(save, save.run.total, 'any')
  if (up) buyItem(save, up, now)
}
