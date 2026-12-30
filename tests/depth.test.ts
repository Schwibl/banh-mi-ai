import { describe, expect, it } from 'vitest'
import { applyClick, applyTick } from '../src/game/actions'
import { buyRecipe, buyUpgrade, setBuyMode } from '../src/game/buy'
import { formatInt } from '../src/game/math'
import { RECIPES } from '../src/game/recipes'
import { crossedMilestone, milestoneMult, nextMilestone } from '../src/game/milestones'
import { recipeOwned } from '../src/game/recipes'
import { emptySave } from '../src/game/state'
import { clickPayout, syncStats, synergyPct } from '../src/game/stats'
import { BASE_PROD_SCALE } from '../src/game/prod-tune'
import { bulkCost, COST_GROWTH, maxAffordable, UPGRADES, upgradeCost } from '../src/game/upgrades'

describe('milestone doublers', () => {
  it('doubles output at 10, 25, 50, and 100 owned', () => {
    expect(milestoneMult(9)).toBe(1)
    expect(milestoneMult(10)).toBe(2)
    expect(milestoneMult(25)).toBe(4)
    expect(milestoneMult(50)).toBe(8)
    expect(milestoneMult(100)).toBe(16)
    expect(nextMilestone(0)).toBe(10)
    expect(nextMilestone(10)).toBe(25)
    expect(nextMilestone(100)).toBe(0)
    expect(crossedMilestone(9, 10)).toBe(10)
    expect(crossedMilestone(10, 11)).toBe(0)
  })

  it('applies the owned milestone when stats are synced', () => {
    const save = emptySave(true)
    save.run.upgrades[0] = 10
    syncStats(save.run)
    expect(save.run.clickPower).toBe(1 + 10 * 1 * 2)
  })
})

describe('cost formula', () => {
  it('grows each purchase by 1.22', () => {
    expect(COST_GROWTH).toBe(1.22)
    const def = UPGRADES[0]
    expect(upgradeCost(def, 0)).toBe(def.baseCost)
    expect(upgradeCost(def, 1)).toBe(Math.ceil(def.baseCost * 1.22))
    expect(upgradeCost(def, 5)).toBe(Math.ceil(def.baseCost * Math.pow(1.22, 5)))
    expect(bulkCost(def, 0, 3)).toBe(upgradeCost(def, 0) + upgradeCost(def, 1) + upgradeCost(def, 2))
  })
})

describe('recipe upgrades', () => {
  it('keeps level 1 recipes cheap enough to buy on level 1', () => {
    expect(RECIPES[0].cost).toBeLessThan(450)
    expect(RECIPES[1].cost).toBeLessThan(450)
    expect(RECIPES[2].cost).toBeLessThan(450)
    const save = emptySave(true)
    save.hasRun = true
    save.run.total = RECIPES[2].cost
    expect(buyRecipe(save, 2, 0)).not.toBeNull()
    expect(save.run.level).toBe(1)
  })

  it('applies a recipe only once', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.total = 1000
    expect(buyRecipe(save, 0, 0)).not.toBeNull()
    expect(recipeOwned(save.run.recipes, 0)).toBe(true)
    const power = save.run.clickPower
    expect(buyRecipe(save, 0, 0)).toBeNull()
    expect(save.run.clickPower).toBe(power)
    expect(save.run.clickPower).toBe(2)
  })

  it('adds click synergy from auto production', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 100
    save.run.recipes = 1 << 1
    syncStats(save.run)
    save.run.autoBps = 100
    expect(synergyPct(save.run)).toBe(1)
    expect(clickPayout(save.run)).toBeCloseTo((save.run.clickPower + 1) * BASE_PROD_SCALE)
    const before = save.run.total
    applyClick(save, 10, 0, 1, true, () => 1)
    expect(save.run.total).toBeGreaterThan(before + save.run.clickPower)
  })
})

describe('buy max math', () => {
  it('buys as many copies as the purse allows', () => {
    const def = UPGRADES[0]
    const total = bulkCost(def, 0, 4) + 3
    expect(maxAffordable(def, 0, total)).toBe(4)
    const save = emptySave(true)
    save.hasRun = true
    save.run.total = total
    setBuyMode(save, 2)
    const report = buyUpgrade(save, 0, 0)
    expect(report?.bought).toBe(4)
    expect(save.run.upgrades[0]).toBe(4)
    expect(save.run.total).toBeCloseTo(3)
  })

  it('lets x10 buy the copies the purse can cover', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.total = UPGRADES[0].baseCost
    setBuyMode(save, 1)
    const report = buyUpgrade(save, 0, 0)
    expect(report?.bought).toBe(1)
    expect(save.run.upgrades[0]).toBe(1)
  })
})

describe('number abbreviations', () => {
  it('shortens large English and Russian totals', () => {
    expect(formatInt(9999, 'en')).toBe('9,999')
    expect(formatInt(12300, 'en')).toBe('12.3K')
    expect(formatInt(1500000, 'en')).toBe('1.5M')
    expect(formatInt(2000000000, 'en')).toBe('2B')
    expect(formatInt(12300, 'ru')).toBe('12,3 тыс.')
    expect(formatInt(1500000, 'ru')).toBe('1,5 млн')
    expect(formatInt(2000000000, 'ru')).toBe('2 млрд')
    expect(formatInt(999500, 'en')).toBe('1M')
    expect(formatInt(999500, 'ru')).toBe('1 млн')
    expect(formatInt(999499, 'en')).toBe('999K')
    expect(formatInt(999500000, 'en')).toBe('1B')
  })
})

describe('tick production', () => {
  it('still pays auto output on tick', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 10
    applyTick(save, 1000, 1000, 0)
    expect(save.run.total).toBeCloseTo(10 * BASE_PROD_SCALE)
  })
})
