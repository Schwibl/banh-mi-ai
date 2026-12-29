import { rebootRun, weightsFromLifetime } from '../src/game/prestige'
import { emptySave } from '../src/game/state'
import { simulatePace, type PaceMap, type PaceResult } from './pacing-sim'
import type { BuyStyle } from './pacing-buy'

export type PrestigePair = {
  first: PaceResult
  second: PaceResult
  weights: number
}

export function simulatePrestige(cps: number, style: BuyStyle, seed = 7, map?: PaceMap): PrestigePair {
  const first = simulatePace(cps, true, 40 * 60 * 1000, false, false, { style, seed, map })
  const weights = weightsFromLifetime(first.lifetime)
  const save = emptySave(true)
  save.meta.lifetime = first.lifetime
  save.hasRun = true
  rebootRun(save, 0)
  const second = simulatePace(cps, true, 40 * 60 * 1000, false, false, {
    style,
    seed,
    map,
    weights: save.meta.weightsTotal,
    perks: save.meta.perks
  })
  return { first, second, weights }
}
