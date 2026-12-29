import { rollingClicks } from './math'
import { milestoneMult } from './milestones'
import { RECIPES, recipeOwned } from './recipes'
import type { RunState } from './state'
import { UPGRADES } from './upgrades'

export function prodMult(run: RunState): number {
  return run.frenzyLeft > 0 ? 7 : 1
}

export function clickStormMult(run: RunState): number {
  return run.stormLeft > 0 ? 10 : 1
}

export function synergyPct(run: RunState): number {
  let pct = 0
  for (let i = 0; i < RECIPES.length; i++) {
    if (!recipeOwned(run.recipes, i)) continue
    if (RECIPES[i].kind === 'synergy') pct += RECIPES[i].value
  }
  return pct
}

export function clickPayout(run: RunState): number {
  const extra = run.autoBps * (synergyPct(run) / 100) * prodMult(run)
  return run.clickPower * prodMult(run) * clickStormMult(run) + extra
}

export function autoPayout(run: RunState): number {
  return run.autoBps * prodMult(run)
}

export function liveRate(run: RunState, now: number): number {
  return autoPayout(run) + rollingClicks(run.clickTimes, now) * clickPayout(run)
}

export function ownedTotal(run: RunState): number {
  let n = 0
  for (let i = 0; i < run.upgrades.length; i++) n += run.upgrades[i]
  return n
}

export function syncStats(run: RunState): void {
  let click = 1
  let auto = 0
  let clickMul = 1
  let autoMul = 1
  let yeast = 0
  const unitMul = new Float64Array(UPGRADES.length)
  for (let i = 0; i < unitMul.length; i++) unitMul[i] = 1
  for (let i = 0; i < RECIPES.length; i++) {
    if (!recipeOwned(run.recipes, i)) continue
    const r = RECIPES[i]
    if (r.kind === 'click') clickMul *= r.value
    else if (r.kind === 'auto') autoMul *= r.value
    else if (r.kind === 'yeast') yeast += r.value
    else if (r.kind === 'unit' && r.unit >= 0) unitMul[r.unit] *= r.value
  }
  for (let i = 0; i < UPGRADES.length; i++) {
    const def = UPGRADES[i]
    const owned = run.upgrades[i]
    const gain = owned * def.power * milestoneMult(owned) * unitMul[i]
    if (def.kind === 'click') click += gain
    else auto += gain
  }
  click *= clickMul
  auto *= autoMul
  if (yeast > 0) auto *= 1 + (yeast / 100) * ownedTotal(run)
  run.clickPower = click
  run.autoBps = auto
}
