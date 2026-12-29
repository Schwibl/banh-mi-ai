import { quotaOf } from './levels'
import { hasPerk, PERK_GOLDEN } from './prestige'
import { baseRate } from './stats'
import type { RunState } from './state'

export const GOLDEN_LIFE_MS = 10000
export const FRENZY_MS = 15000
export const STORM_MS = 8000
export const BOOST_QUOTA_CAP = 0.1
export const GOLDEN_WAIT_MIN = 120000
export const GOLDEN_WAIT_SPAN = 100000

export type GoldenEffect = 0 | 1 | 2

export function nextGoldenWait(rand = Math.random, perks = 0): number {
  const wait = GOLDEN_WAIT_MIN + Math.floor(rand() * GOLDEN_WAIT_SPAN)
  return hasPerk(perks, PERK_GOLDEN) ? Math.floor(wait / 1.2) : wait
}

export function scheduleGolden(run: RunState, rand = Math.random): void {
  run.goldenLifeMs = 0
  run.goldenWaitMs = nextGoldenWait(rand, run.perks)
}

export function spawnGolden(run: RunState, rand = Math.random): void {
  run.goldenLifeMs = GOLDEN_LIFE_MS
  run.goldenWaitMs = 0
  run.goldenX = 12 + Math.floor(rand() * 76)
  run.goldenY = 36 + Math.floor(rand() * 46)
}

export function forceGolden(run: RunState, effect: number, x = 50, y = 42): void {
  run.goldenLifeMs = GOLDEN_LIFE_MS
  run.goldenWaitMs = 0
  run.goldenX = x
  run.goldenY = y
  run.goldenForce = effect < 0 ? 255 : effect
}

export function stepGolden(run: RunState, dt: number, rand = Math.random): 'none' | 'spawn' | 'hide' {
  if (run.frenzyLeft > 0) run.frenzyLeft = Math.max(0, run.frenzyLeft - dt)
  if (run.stormLeft > 0) run.stormLeft = Math.max(0, run.stormLeft - dt)
  if (run.goldenLifeMs > 0) {
    run.goldenLifeMs = Math.max(0, run.goldenLifeMs - dt)
    if (run.goldenLifeMs <= 0) {
      scheduleGolden(run, rand)
      return 'hide'
    }
    return 'none'
  }
  if (run.goldenWaitMs <= 0) run.goldenWaitMs = nextGoldenWait(rand, run.perks)
  run.goldenWaitMs = Math.max(0, run.goldenWaitMs - dt)
  if (run.goldenWaitMs <= 0) {
    spawnGolden(run, rand)
    return 'spawn'
  }
  return 'none'
}

export function luckyGain(run: RunState, now: number): number {
  const quota = quotaOf(run.level)
  const cap = quota * BOOST_QUOTA_CAP
  const floor = Math.max(quota * 0.05, 20)
  const prod = Math.max(baseRate(run, now), 1) * 60
  return Math.min(cap, Math.max(floor, Math.min(cap, prod)))
}

export function clearBoosts(run: RunState): void {
  run.frenzyLeft = 0
  run.stormLeft = 0
  run.boostRoom = 0
}

export function clickGolden(run: RunState, now: number, rand = Math.random): GoldenEffect | null {
  if (run.goldenLifeMs <= 0) return null
  const forced = run.goldenForce
  const effect = (forced <= 2 ? forced : Math.floor(rand() * 3)) as GoldenEffect
  run.goldenForce = 255
  run.goldenLifeMs = 0
  scheduleGolden(run, rand)
  if (effect === 0) {
    run.frenzyLeft = FRENZY_MS
    run.boostRoom = quotaOf(run.level) * BOOST_QUOTA_CAP
  } else if (effect === 1) {
    const gain = luckyGain(run, now)
    run.total += gain
    run.levelEarned += gain
    run.boostRoom = 0
  } else {
    run.stormLeft = STORM_MS
    run.boostRoom = quotaOf(run.level) * BOOST_QUOTA_CAP
  }
  return effect
}
