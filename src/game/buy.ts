import { applyAchievements } from './ach-apply'
import { type AchId } from './achievements'
import { crossedMilestone } from './milestones'
import { grantRecipe, RECIPES, recipeCost, recipeOwned } from './recipes'
import { syncStats } from './stats'
import type { SaveState } from './state'
import { bulkCost, buyCount, UPGRADES } from './upgrades'

export type BuyReport = {
  unlocked: AchId[]
  milestone: number
  bought: number
}

function achAfterBuy(save: SaveState, now: number, click: boolean, auto: boolean): AchId[] {
  return applyAchievements(save, now, { boughtClick: click, boughtAuto: auto, chaos: 0, won: false })
}

export function buyUpgrade(save: SaveState, index: number, now: number, mode = save.run.buyMode): BuyReport | null {
  const def = UPGRADES[index]
  if (!def || def.unlock > save.run.level) return null
  const owned = save.run.upgrades[index]
  const n = buyCount(mode, def, owned, save.run.total)
  if (n <= 0) return null
  const cost = bulkCost(def, owned, n)
  if (save.run.total < cost) return null
  save.run.total -= cost
  save.run.upgrades[index] = owned + n
  syncStats(save.run)
  return {
    unlocked: achAfterBuy(save, now, def.kind === 'click', def.kind === 'auto'),
    milestone: crossedMilestone(owned, owned + n),
    bought: n
  }
}

export function buyRecipe(save: SaveState, index: number, now: number): AchId[] | null {
  const def = RECIPES[index]
  if (!def || def.unlock > save.run.level) return null
  if (recipeOwned(save.run.recipes, index)) return null
  const cost = recipeCost(save.run, index)
  if (save.run.total < cost) return null
  save.run.total -= cost
  save.run.recipes = grantRecipe(save.run.recipes, index)
  syncStats(save.run)
  return achAfterBuy(save, now, false, false)
}

export function setBuyMode(save: SaveState, mode: number): void {
  save.run.buyMode = mode === 1 || mode === 2 ? mode : 0
}
