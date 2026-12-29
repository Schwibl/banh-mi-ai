import { evaluateAchievements, type AchId } from './achievements'
import { recordClick } from './math'
import { currentRate, latchDestruction, tryAdvance } from './progression'
import { UPGRADES, upgradeCost } from './upgrades'
import type { SaveState, ScoreRow } from './state'

export type ActionResult = {
  advanced: 'stay' | 'next' | 'win'
  unlocked: AchId[]
}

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

export function applyClick(save: SaveState, now: number, chaosCount: number, points: number, baked: boolean): ActionResult {
  const run = save.run
  const gained = Math.max(1, points) * run.clickPower
  run.total += gained
  run.levelEarned += gained
  run.clicks++
  if (baked) {
    run.bakes++
    run.levelBakes++
  }
  run.clickHead = recordClick(run.clickTimes, run.clickHead, now)
  const rate = currentRate(run, now)
  if (rate > run.peakBps) run.peakBps = rate
  const peak = latchDestruction(run, now)
  const advanced = tryAdvance(run, now)
  const unlocked = applyAch(save, now, { chaos: chaosCount, destruction: peak, won: advanced === 'win' })
  return { advanced, unlocked }
}

export function applyTick(save: SaveState, now: number, dt: number, chaosCount: number): ActionResult {
  const run = save.run
  run.elapsedMs += dt
  const gained = run.autoBps * (dt / 1000)
  run.total += gained
  run.levelEarned += gained
  const rate = currentRate(run, now)
  if (rate > run.peakBps) run.peakBps = rate
  const peak = latchDestruction(run, now)
  const advanced = tryAdvance(run, now)
  const unlocked = applyAch(save, now, { chaos: chaosCount, destruction: peak, won: advanced === 'win' })
  return { advanced, unlocked }
}

export function buyUpgrade(save: SaveState, index: number, now: number): AchId[] | null {
  const def = UPGRADES[index]
  if (!def || def.unlock > save.run.level) return null
  const owned = save.run.upgrades[index]
  if (owned >= 255) return null
  const cost = upgradeCost(def, owned)
  if (save.run.total < cost) return null
  save.run.total -= cost
  save.run.upgrades[index] = owned + 1
  if (def.kind === 'click') save.run.clickPower += def.power
  else save.run.autoBps += def.power
  return applyAch(save, now, { boughtClick: def.kind === 'click', boughtAuto: def.kind === 'auto' })
}

export function applyChaos(save: SaveState, now: number, chaosCount: number, hits: number, baked: number): ActionResult | null {
  if (now < save.run.chaosReadyAt) return null
  if (hits <= 0) return null
  save.run.chaosReadyAt = now + 8000
  const gained = save.run.clickPower * Math.max(1, hits)
  save.run.total += gained
  save.run.levelEarned += gained
  save.run.clicks++
  save.run.bakes += baked
  save.run.levelBakes += baked
  save.run.clickHead = recordClick(save.run.clickTimes, save.run.clickHead, now)
  const rate = currentRate(save.run, now)
  if (rate > save.run.peakBps) save.run.peakBps = rate
  const peak = latchDestruction(save.run, now)
  const advanced = tryAdvance(save.run, now)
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
  applyAch(save, now, { won: true })
  return row
}
