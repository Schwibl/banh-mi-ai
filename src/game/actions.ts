import { applyAchievements } from './ach-apply'
import { prodBoost, setMilkFromBits } from './ach-milk'
import { type AchId } from './achievements'
import { buyRecipe, buyUpgrade, type BuyReport } from './buy'
import { clickGolden, type GoldenEffect } from './golden'
import { noteClick, noteGain, noteGolden, notePlay, noteWin } from './ledger'
import { snapshotPrestige } from './prestige'
import { recordClick } from './math'
import { currentRate, latchDestruction, tryAdvance } from './progression'
import { decayCombo, noteComboHit } from './combo'
import { CRIT_MUL, rollCrit } from './crit'
import { autoPayout, capBoostPay, clickPayout, clickPayoutBase, syncStats } from './stats'
import type { SaveState, ScoreRow } from './state'

export type ActionResult = {
  advanced: 'stay' | 'next' | 'win'
  unlocked: AchId[]
  crit: boolean
  payMul: number
}

export { buyRecipe, buyUpgrade }
export type { BuyReport }

function applyAch(save: SaveState, now: number, extra: { chaos?: number; won?: boolean; destruction?: number; rate?: number }): AchId[] {
  return applyAchievements(save, now, extra)
}

function syncMilk(save: SaveState): void {
  setMilkFromBits({ lo: save.achievements, hi: save.achHi })
}

function grant(save: SaveState, gained: number): void {
  save.run.total += gained
  save.run.levelEarned += gained
  noteGain(save, gained)
}

export function applyClick(save: SaveState, now: number, chaosCount: number, points: number, baked: boolean, rand: () => number = Math.random): ActionResult {
  syncMilk(save)
  const run = save.run
  const n = Math.max(1, points)
  const comboMul = noteComboHit(run, now)
  const crit = rollCrit(rand)
  const payMul = comboMul * (crit ? CRIT_MUL : 1)
  grant(save, capBoostPay(run, n * clickPayout(run) * payMul, n * clickPayoutBase(run) * payMul))
  run.clicks++
  noteClick(save)
  if (baked) {
    run.bakes++
    run.levelBakes++
  }
  run.clickHead = recordClick(run.clickTimes, run.clickHead, now)
  const rate = currentRate(run, now)
  if (rate > run.peakBps) run.peakBps = rate
  const peak = latchDestruction(run, now)
  const advanced = tryAdvance(run, now)
  if (advanced === 'next') save.meta.offlinePaid = 0
  const unlocked = applyAch(save, now, { chaos: chaosCount, destruction: peak, won: advanced === 'win', rate })
  return { advanced, unlocked, crit, payMul }
}

export function applyTick(save: SaveState, now: number, dt: number, chaosCount: number): ActionResult {
  syncMilk(save)
  const run = save.run
  run.elapsedMs += dt
  decayCombo(run, now)
  notePlay(save, dt)
  grant(save, capBoostPay(run, autoPayout(run) * (dt / 1000), run.autoBps * prodBoost() * (dt / 1000)))
  const rate = currentRate(run, now)
  if (rate > run.peakBps) run.peakBps = rate
  const peak = latchDestruction(run, now)
  const advanced = tryAdvance(run, now)
  if (advanced === 'next') save.meta.offlinePaid = 0
  const unlocked = applyAch(save, now, { chaos: chaosCount, destruction: peak, won: advanced === 'win', rate })
  return { advanced, unlocked, crit: false, payMul: 1 }
}

export function applyGolden(save: SaveState, now: number, rand = Math.random): { effect: GoldenEffect; result: ActionResult } | null {
  syncMilk(save)
  const before = save.run.total
  const effect = clickGolden(save.run, now, rand)
  if (effect === null) return null
  noteGolden(save)
  noteGain(save, save.run.total - before)
  const rate = currentRate(save.run, now)
  if (rate > save.run.peakBps) save.run.peakBps = rate
  const peak = latchDestruction(save.run, now)
  const advanced = tryAdvance(save.run, now)
  if (advanced === 'next') save.meta.offlinePaid = 0
  const unlocked = applyAch(save, now, { destruction: peak, won: advanced === 'win', rate })
  return { effect, result: { advanced, unlocked, crit: false, payMul: 1 } }
}

export function applyChaos(save: SaveState, now: number, chaosCount: number, hits: number, baked: number): ActionResult | null {
  syncMilk(save)
  if (now < save.run.chaosReadyAt) return null
  if (hits <= 0) return null
  save.run.chaosReadyAt = now + 8000
  const n = Math.max(1, hits)
  grant(save, capBoostPay(save.run, clickPayout(save.run) * n, clickPayoutBase(save.run) * n))
  save.run.clicks++
  noteClick(save)
  save.run.bakes += baked
  save.run.levelBakes += baked
  save.run.clickHead = recordClick(save.run.clickTimes, save.run.clickHead, now)
  const rate = currentRate(save.run, now)
  if (rate > save.run.peakBps) save.run.peakBps = rate
  const peak = latchDestruction(save.run, now)
  const advanced = tryAdvance(save.run, now)
  if (advanced === 'next') save.meta.offlinePaid = 0
  const unlocked = applyAch(save, now, { chaos: chaosCount, destruction: peak, won: advanced === 'win', rate })
  return { advanced, unlocked, crit: false, payMul: 1 }
}

export function finishWin(save: SaveState, now: number): ScoreRow {
  const row: ScoreRow = {
    name: save.name || 'Chef',
    clearMs: save.run.elapsedMs,
    peakBps: save.run.peakBps,
    clicks: save.run.clicks,
    date: Math.floor(now / 1000),
    total: save.run.total
  }
  save.scores = [row, ...save.scores].sort((a, b) => a.clearMs - b.clearMs).slice(0, 10)
  save.hasRun = false
  noteWin(save, save.run.elapsedMs)
  snapshotPrestige(save)
  applyAch(save, now, { won: true })
  return row
}

export function refreshStats(save: SaveState): void {
  syncStats(save.run)
}
