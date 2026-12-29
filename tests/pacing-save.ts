import { buyRecipe, buyUpgrade } from '../src/game/buy'
import { targetOf } from '../src/game/levels'
import { RECIPES, recipeOwned } from '../src/game/recipes'
import { emptySave } from '../src/game/state'
import { clickPayoutBase } from '../src/game/stats'
import { UPGRADES, upgradeCost } from '../src/game/upgrades'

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

export function saverTick(save: Save, now: number, cps: number, trialGain: (save: Save, cps: number, kind: 'recipe' | 'upgrade', index: number) => number, seconds = 10): void {
  const budget = horizon(save, cps, seconds)
  let best: Item | null = null
  let bestScore = -1
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i) || r.cost > budget) continue
    const gain = r.cost <= save.run.total ? trialGain(save, cps, 'recipe', i) : liveGain(save, cps) * Math.max(0.2, r.value - 1)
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
    const gain = cost <= save.run.total ? trialGain(save, cps, 'upgrade', i) : u.power
    const score = Math.max(0, gain) / cost
    if (score > bestScore) {
      bestScore = score
      best = { kind: 'upgrade', index: i, cost }
    }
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
