import { evaluateAchievements, type AchId } from './achievements'
import { buyRecipe, buyUpgrade, type BuyReport } from './buy'
import { clickGolden, type GoldenEffect } from './golden'
import { noteClick, noteGain, noteGolden, notePlay, noteWin } from './ledger'
import { snapshotPrestige } from './prestige'
import { recordClick } from './math'
import { currentRate, latchDestruction, tryAdvance } from './progression'
import { autoPayout, capBoostPay, clickPayout, clickPayoutBase, syncStats } from './stats'
import { UPGRADES } from './upgrades'
import type { SaveState, ScoreRow } from './state'

export type ActionResult = {
  advanced: 'stay' | 'next' | 'win'
  unlocked: AchId[]
}

export { buyRecipe, buyUpgrade }
export type { BuyReport }

function achCtx(save: SaveState, now: number, extra: Partial<{ boughtClick: boolean; boughtAuto: boolean; chaos: number; won: boolean; destruction: number }>) {
  const run = save.run
  return {
    clicks: run.clicks,
    level: run.level,
    clickPower: run.clickPower,
    autoBps: run.autoBps,
    rate: currentRate(run, now),
    destruction: extra.destruction ?? run.peakDest,
    chaos: extra.chaos ?? 0,
    won: extra.won ?? false,
    boughtClick: extra.boughtClick ?? run.upgrades.some((n, i) => n > 0 && UPGRADES[i].kind === 'click'),
    boughtAuto: extra.boughtAuto ?? run.upgrades.some((n, i) => n > 0 && UPGRADES[i].kind === 'auto')
  }
}

function applyAch(save: SaveState, now: number, extra: Parameters<typeof achCtx>[2]): AchId[] {
  const result = evaluateAchievements(save.achievements, achCtx(save, now, extra))
  save.achievements = result.bits
  return result.unlocked
}

function grant(save: SaveState, gained: number): void {
  save.run.total += gained
  save.run.levelEarned += gained
  noteGain(save, gained)
}

export function applyClick(save: SaveState, now: number, chaosCount: number, points: number, baked: boolean): ActionResult {
  const run = save.run
  const n = Math.max(1, points)
  grant(save, capBoostPay(run, n * clickPayout(run), n * clickPayoutBase(run)))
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
  const unlocked = applyAch(save, now, { chaos: chaosCount, destruction: peak, won: advanced === 'win' })
  return { advanced, unlocked }
}

export function applyTick(save: SaveState, now: number, dt: number, chaosCount: number): ActionResult {
  const run = save.run
  run.elapsedMs += dt
  notePlay(save, dt)
  grant(save, capBoostPay(run, autoPayout(run) * (dt / 1000), run.autoBps * (dt / 1000)))
  const rate = currentRate(run, now)
  if (rate > run.peakBps) run.peakBps = rate
  const peak = latchDestruction(run, now)
  const advanced = tryAdvance(run, now)
  if (advanced === 'next') save.meta.offlinePaid = 0
  const unlocked = applyAch(save, now, { chaos: chaosCount, destruction: peak, won: advanced === 'win' })
  return { advanced, unlocked }
}

export function applyGolden(save: SaveState, now: number, rand = Math.random): { effect: GoldenEffect; result: ActionResult } | null {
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
  const unlocked = applyAch(save, now, { destruction: peak, won: advanced === 'win' })
  return { effect, result: { advanced, unlocked } }
}

export function applyChaos(save: SaveState, now: number, chaosCount: number, hits: number, baked: number): ActionResult | null {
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
  const unlocked = applyAch(save, now, { chaos: chaosCount, destruction: peak, won: advanced === 'win' })
  return { advanced, unlocked }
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
