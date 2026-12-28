import { LEVEL_COUNT, clampLevel, targetOf } from './levels'
import { combinedRate, destructionRatio, progressRatio } from './math'
import type { RunState } from './state'

export function currentRate(run: RunState, now: number): number {
  return combinedRate(run.autoBps, run.clickPower, run.clickTimes, now)
}

export function canAdvance(run: RunState, now: number): boolean {
  if (run.level >= LEVEL_COUNT) return currentRate(run, now) >= targetOf(LEVEL_COUNT)
  return currentRate(run, now) >= targetOf(run.level)
}

export function tryAdvance(run: RunState, now: number): 'stay' | 'next' | 'win' {
  if (!canAdvance(run, now)) return 'stay'
  if (run.level >= LEVEL_COUNT) return 'win'
  run.level = clampLevel(run.level + 1)
  run.peakBps = Math.max(run.peakBps, currentRate(run, now))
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

export function levelDestruction(run: RunState, now: number): number {
  return destructionRatio(run.level, currentRate(run, now), targetOf(run.level))
}

export function isOneWay(from: number, to: number): boolean {
  return to >= from && to <= LEVEL_COUNT
}
