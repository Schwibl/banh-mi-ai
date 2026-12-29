import { buyRecipe, buyUpgrade, setBuyMode } from '../src/game/buy'
import { RECIPES, recipeOwned } from '../src/game/recipes'
import { emptySave } from '../src/game/state'
import { UPGRADES, upgradeCost, maxAffordable, bulkCost } from '../src/game/upgrades'

export type BuyStyle = 'smart' | 'naive' | 'click' | 'max'

type Save = ReturnType<typeof emptySave>

function bestRecipe(save: Save): number {
  let best = -1
  let bestCost = 1e18
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i)) continue
    if (save.run.total < r.cost) continue
    if (r.cost < bestCost) {
      bestCost = r.cost
      best = i
    }
  }
  return best
}

function bestBuy(save: Save, clickBias: number): number {
  let best = -1
  let bestScore = -1
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level) continue
    if (save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (save.run.total < cost) continue
    const score = (u.kind === 'click' ? u.power * clickBias : u.power) / cost
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  }
  return best
}

function cheapestItem(save: Save): { kind: 'recipe' | 'upgrade'; index: number } | null {
  let best: { kind: 'recipe' | 'upgrade'; index: number } | null = null
  let bestCost = 1e18
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i)) continue
    if (save.run.total < r.cost || r.cost >= bestCost) continue
    bestCost = r.cost
    best = { kind: 'recipe', index: i }
  }
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (save.run.total < cost || cost >= bestCost) continue
    bestCost = cost
    best = { kind: 'upgrade', index: i }
  }
  return best
}

function bestMax(save: Save): number {
  let best = -1
  let bestScore = -1
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const n = maxAffordable(u, save.run.upgrades[i], save.run.total)
    if (n <= 0) continue
    const cost = bulkCost(u, save.run.upgrades[i], n)
    const score = (n * u.power) / Math.max(1, cost)
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  }
  return best
}

export function shopTick(save: Save, now: number, style: BuyStyle): void {
  if (style === 'naive') {
    for (let n = 0; n < 12; n++) {
      const item = cheapestItem(save)
      if (!item) break
      if (item.kind === 'recipe') buyRecipe(save, item.index, now)
      else buyUpgrade(save, item.index, now)
    }
    return
  }
  if (style === 'max') setBuyMode(save, 2)
  for (let n = 0; n < 4; n++) {
    const rec = bestRecipe(save)
    if (rec < 0) break
    buyRecipe(save, rec, now)
  }
  const bias = style === 'click' ? 4 : 1
  for (let n = 0; n < 8; n++) {
    const idx = style === 'max' ? bestMax(save) : bestBuy(save, bias)
    if (idx < 0) break
    buyUpgrade(save, idx, now)
  }
}
