import type { RunState } from './state'

export const COMBO_DECAY_MS = 1200
export const COMBO_CAP = 20

export function comboMul(combo: number): number {
  const n = Math.min(Math.max(combo - 1, 0), COMBO_CAP - 1)
  return 1 + 0.5 * n / (COMBO_CAP - 1)
}

export function decayCombo(run: RunState, now: number): void {
  if (run.combo <= 0) return
  if (now - run.comboAt > COMBO_DECAY_MS) run.combo = 0
}

export function noteComboHit(run: RunState, now: number): number {
  decayCombo(run, now)
  run.combo = Math.min(COMBO_CAP, run.combo + 1)
  run.comboAt = now
  return comboMul(run.combo)
}
