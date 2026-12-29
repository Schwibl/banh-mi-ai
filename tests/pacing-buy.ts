import { buyRecipe, buyUpgrade, setBuyMode } from '../src/game/buy'
import { RECIPES, recipeCost, recipeOwned } from '../src/game/recipes'
import { cloneRun, emptySave } from '../src/game/state'
import { clickPayoutBase } from '../src/game/stats'
import { UPGRADES, upgradeCost, maxAffordable, bulkCost } from '../src/game/upgrades'
import { bestTen, clickSaveTick, saverTick } from './pacing-save'

export type BuyStyle = 'smart' | 'naive' | 'click' | 'max' | 'value' | 'saver' | 'saver20' | 'clicksave' | 'ten'

type Save = ReturnType<typeof emptySave>
function bestRecipe(save: Save): number {
  let best = -1
  let bestCost = 1e18
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i)) continue
    const cost = recipeCost(save.run, i)
    if (save.run.total < cost) continue
    if (cost < bestCost) {
      bestCost = cost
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
    const cost = recipeCost(save.run, i)
    if (save.run.total < cost || cost >= bestCost) continue
    bestCost = cost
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

function bestMax(save: Save, minN: number): number {
  let best = -1
  let bestScore = -1
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const n = maxAffordable(u, save.run.upgrades[i], save.run.total)
    if (n < minN) continue
    const cost = bulkCost(u, save.run.upgrades[i], n)
    const score = (n * u.power) / Math.max(1, cost)
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  }
  return best
}


function liveGain(save: Save, cps: number): number {
  return save.run.autoBps + cps * clickPayoutBase(save.run)
}

function trialGain(save: Save, cps: number, kind: 'recipe' | 'upgrade', index: number): number {
  const copy = emptySave(true)
  copy.run = cloneRun(save.run)
  const need = kind === 'recipe' ? recipeCost(copy.run, index) : upgradeCost(UPGRADES[index], copy.run.upgrades[index])
  copy.run.total = Math.max(copy.run.total, need)
  const before = liveGain(copy, cps)
  if (kind === 'recipe') {
    if (!buyRecipe(copy, index, 0)) return -1
  } else if (!buyUpgrade(copy, index, 0, 0)) return -1
  return liveGain(copy, cps) - before
}

function trialScore(save: Save, cps: number, kind: 'recipe' | 'upgrade', index: number): number {
  const copy = emptySave(true)
  copy.run = cloneRun(save.run)
  const beforeAuto = copy.run.autoBps
  const beforeClick = cps * clickPayoutBase(copy.run)
  if (kind === 'recipe') {
    if (!buyRecipe(copy, index, 0)) return -1
  } else if (!buyUpgrade(copy, index, 0, 0)) return -1
  return (copy.run.autoBps - beforeAuto) + (cps * clickPayoutBase(copy.run) - beforeClick)
}

function bestValue(save: Save, cps: number): { kind: 'recipe' | 'upgrade'; index: number } | null {
  let best: { kind: 'recipe' | 'upgrade'; index: number } | null = null
  let bestScore = -1
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    const cost = recipeCost(save.run, i)
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i) || save.run.total < cost) continue
    const gain = trialScore(save, cps, 'recipe', i)
    const score = gain / cost
    if (score > bestScore) {
      bestScore = score
      best = { kind: 'recipe', index: i }
    }
  }
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (save.run.total < cost) continue
    const gain = trialScore(save, cps, 'upgrade', i)
    const score = gain / cost
    if (score > bestScore) {
      bestScore = score
      best = { kind: 'upgrade', index: i }
    }
  }
  return best
}

let maxWait = 0

export function resetBuyWait(): void {
  maxWait = 0
}

export function shopTick(save: Save, now: number, style: BuyStyle, cps = 6): void {
  if (style === 'naive') {
    for (let n = 0; n < 12; n++) {
      const item = cheapestItem(save)
      if (!item) break
      if (item.kind === 'recipe') buyRecipe(save, item.index, now)
      else buyUpgrade(save, item.index, now)
    }
    return
  }
  if (style === 'value') {
    for (let n = 0; n < 8; n++) {
      const item = bestValue(save, cps)
      if (!item) break
      if (item.kind === 'recipe') buyRecipe(save, item.index, now)
      else buyUpgrade(save, item.index, now, 0)
    }
    return
  }
  if (style === 'saver' || style === 'saver20') {
    const seconds = style === 'saver20' ? 22 : 10
    for (let n = 0; n < 4; n++) saverTick(save, now, cps, trialGain, seconds)
    return
  }
  if (style === 'clicksave') {
    for (let n = 0; n < 8; n++) clickSaveTick(save, now, cps)
    return
  }
  if (style === 'ten') setBuyMode(save, 1)
  if (style === 'max') setBuyMode(save, 2)
  for (let n = 0; n < 4; n++) {
    const rec = bestRecipe(save)
    if (rec < 0) break
    buyRecipe(save, rec, now)
  }
  const bias = style === 'click' ? 4 : 1
  for (let n = 0; n < 8; n++) {
    const idx = style === 'max' ? bestMax(save, 2) : style === 'ten' ? bestTen(save, bestBuy) : bestBuy(save, bias)
    if (idx < 0) break
    if (buyUpgrade(save, idx, now, style === 'ten' && save.run.upgrades[idx] >= 10 && bestMax(save, 10) >= 0 ? 1 : 0) && style === 'ten') break
  }
  if (style === 'max') {
    if (bestMax(save, 2) >= 0) maxWait = 0
    else {
      maxWait++
      if (maxWait >= 16) {
        const idx = bestMax(save, 1)
        if (idx >= 0) buyUpgrade(save, idx, now)
        maxWait = 0
      }
    }
  }
}
