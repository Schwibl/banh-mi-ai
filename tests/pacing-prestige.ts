import { hasPerk, PERK_RECIPES, rebootRun, weightsFromLifetime } from '../src/game/prestige'
import { emptySave } from '../src/game/state'
import { simulatePace, type PaceMap, type PaceResult } from './pacing-sim'
import type { BuyStyle } from './pacing-buy'

export type PrestigePair = {
  first: PaceResult
  second: PaceResult
  weights: number
}

export type MultiRun = {
  runs: PaceResult[]
  weights: number[]
}

const BREAK_MS = 4 * 60 * 60 * 1000

export function simulatePrestige(cps: number, style: BuyStyle, seed = 7, map?: PaceMap): PrestigePair {
  const first = simulatePace(cps, true, 40 * 60 * 1000, false, false, { style, seed, map })
  const weights = weightsFromLifetime(first.lifetime)
  const save = emptySave(true)
  save.meta.lifetime = first.lifetime
  save.hasRun = true
  save.run.recipes = first.recipes
  rebootRun(save, 0)
  const second = simulatePace(cps, true, 40 * 60 * 1000, false, false, {
    style,
    seed,
    map,
    weights: save.meta.weightsTotal,
    perks: save.meta.perks,
    recipes: save.meta.keptRecipes,
    achLo: first.achLo,
    achHi: first.achHi,
    reboots: save.meta.reboots
  })
  return { first, second, weights }
}

export function simulateKeptRecipes(cps: number, style: BuyStyle, seed = 7, map?: PaceMap): PrestigePair {
  const first = simulatePace(cps, true, 40 * 60 * 1000, false, false, { style, seed, map, perks: PERK_RECIPES })
  const save = emptySave(true)
  save.hasRun = true
  save.meta.lifetime = first.lifetime
  save.meta.perks = PERK_RECIPES
  save.run.recipes = first.recipes
  rebootRun(save, 0)
  const second = simulatePace(cps, true, 40 * 60 * 1000, false, false, {
    style,
    seed,
    map,
    weights: save.meta.weightsTotal,
    perks: PERK_RECIPES,
    recipes: first.recipes,
    achLo: first.achLo,
    achHi: first.achHi,
    reboots: save.meta.reboots
  })
  return { first, second, weights: save.meta.weightsTotal }
}

export function simulateRuns(cps: number, style: BuyStyle, perks: number, seed = 7, map?: PaceMap, count = 5): MultiRun {
  const runs: PaceResult[] = []
  const weights: number[] = []
  let lifetime = 0
  let weightsTotal = 0
  let recipes = 0
  let achLo = 0
  let achHi = 0
  let reboots = 0
  for (let i = 0; i < count; i++) {
    const run = simulatePace(cps, true, 40 * 60 * 1000, false, false, {
      style,
      seed,
      map,
      weights: weightsTotal,
      perks,
      recipes: hasPerk(perks, PERK_RECIPES) ? recipes : 0,
      offlineMs: i === 0 ? 0 : BREAK_MS,
      achLo,
      achHi,
      reboots
    })
    runs.push(run)
    weights.push(weightsTotal)
    lifetime += run.lifetime
    recipes = run.recipes
    achLo = run.achLo
    achHi = run.achHi
    const save = emptySave(true)
    save.hasRun = true
    save.meta.lifetime = lifetime
    save.meta.weightsTotal = weightsTotal
    save.meta.perks = perks
    save.run.recipes = recipes
    if (i + 1 < count) {
      rebootRun(save, 0)
      weightsTotal = save.meta.weightsTotal
      recipes = save.meta.keptRecipes || recipes
      reboots = save.meta.reboots
    }
  }
  return { runs, weights }
}
