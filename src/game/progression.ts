import { LEVEL_COUNT, clampLevel, quotaOf, targetOf } from './levels'
import { combinedRate, progressRatio } from './math'
import type { RunState } from './state'

export function currentRate(run: RunState, now: number): number {
  return combinedRate(run.autoBps, run.clickPower, run.clickTimes, now)
}

export function quotaProgress(run: RunState): number {
  return progressRatio(run.levelEarned, quotaOf(run.level))
}

export function canAdvance(run: RunState, now: number): boolean {
  if (currentRate(run, now) < targetOf(run.level)) return false
  return run.levelEarned >= quotaOf(run.level)
}

export function tryAdvance(run: RunState, now: number): 'stay' | 'next' | 'win' {
  if (!canAdvance(run, now)) return 'stay'
  if (run.level >= LEVEL_COUNT) return 'win'
  run.level = clampLevel(run.level + 1)
  run.peakBps = Math.max(run.peakBps, currentRate(run, now))
  run.peakDest = 0
  run.levelBakes = 0
  run.levelEarned = 0
  return 'next'
}

export function lockLevel(run: RunState, requested: number): number {
  const want = clampLevel(requested)
  if (want !== run.level) return run.level
  return run.level
}

export function levelProgress(run: RunState, now: number): number {
  return progressRatio(currentRate(run, now), targetOf(run.level))
}

export function latchDestruction(run: RunState, now: number): number {
  const live = Math.min(1, run.bakes / 80)
  if (live > run.peakDest) run.peakDest = live
  void now
  return run.peakDest
}

export function levelDestruction(run: RunState, now: number): number {
  return Math.max(run.peakDest, latchDestruction(run, now))
}

export function isOneWay(from: number, to: number): boolean {
  return to >= from && to <= LEVEL_COUNT
}
