import { describe, expect, it } from 'vitest'
import { WEIGHT_KNEE, WEIGHT_STEP, WEIGHT_STEP_LATE, weightMult } from '../src/game/prestige'
import { RECIPE_KEEP, RECIPES, recipeCost } from '../src/game/recipes'
import { enPrestige } from '../src/i18n/en-prestige'
import { ruPrestige } from '../src/i18n/ru-prestige'
import { pctLabel } from '../src/i18n/prestige-pct'

describe('prestige copy', () => {
  it('shows the live weight and recipe figures in English and Russian', () => {
    const early = pctLabel(WEIGHT_STEP, false)
    const late = pctLabel(WEIGHT_STEP_LATE, false)
    const off = pctLabel(1 - RECIPE_KEEP, false)
    expect(enPrestige.weightsBonus.includes(String(WEIGHT_KNEE))).toBe(true)
    expect(enPrestige.weightsBonus.includes(early)).toBe(true)
    expect(enPrestige.weightsBonus.includes(late)).toBe(true)
    expect(enPrestige.perkRecipess.includes(off)).toBe(true)
    expect(ruPrestige.weightsBonus.includes(pctLabel(WEIGHT_STEP, true))).toBe(true)
    expect(ruPrestige.weightsBonus.includes(pctLabel(WEIGHT_STEP_LATE, true))).toBe(true)
    expect(ruPrestige.perkRecipess.includes(pctLabel(1 - RECIPE_KEEP, true))).toBe(true)
    expect(weightMult(1)).toBeCloseTo(1 + WEIGHT_STEP)
    expect(weightMult(WEIGHT_KNEE)).toBeCloseTo(1 + WEIGHT_STEP * WEIGHT_KNEE)
    expect(weightMult(WEIGHT_KNEE + 1)).toBeCloseTo(1 + WEIGHT_STEP * WEIGHT_KNEE + WEIGHT_STEP_LATE)
    const run = { recipes: 0, perks: 4, keptRecipes: 1 }
    expect(recipeCost(run, 0)).toBe(Math.ceil(RECIPES[0].cost * RECIPE_KEEP))
  })
})
