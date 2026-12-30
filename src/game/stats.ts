import { prodBoost } from './ach-milk'
import { rollingClicks } from './math'
import { milestoneMult } from './milestones'
import { hasPerk, PERK_AUTO, weightMult } from './prestige'
import { RECIPES, recipeActive } from './recipes'
import type { RunState } from './state'
import { UPGRADES } from './upgrades'

export function prodMult(run: RunState): number {
  return run.frenzyLeft > 0 ? 3 : 1
}

export function clickStormMult(run: RunState): number {
  return run.stormLeft > 0 ? 5 : 1
}

export function synergyPct(run: RunState): number {
  let pct = 0
  for (let i = 0; i < RECIPES.length; i++) {
    if (!recipeActive(run.recipes, run.level, i)) continue
    if (RECIPES[i].kind === 'synergy') pct += RECIPES[i].value
  }
  return pct
}

export function clickPayoutBase(run: RunState): number {
  return (run.clickPower + run.autoBps * (synergyPct(run) / 100)) * prodBoost()
}

export function clickPayout(run: RunState): number {
  const extra = run.autoBps * (synergyPct(run) / 100) * prodMult(run)
  return (run.clickPower * prodMult(run) + extra) * clickStormMult(run) * prodBoost()
}

export function autoPayout(run: RunState): number {
  return run.autoBps * prodMult(run) * prodBoost()
}

export function capBoostPay(run: RunState, boosted: number, base: number): number {
  if (run.frenzyLeft <= 0 && run.stormLeft <= 0) return boosted
  const extra = boosted - base
  if (extra <= 0) return boosted
  const allow = Math.min(extra, Math.max(0, run.boostRoom))
  run.boostRoom -= allow
  if (run.boostRoom <= 0) {
    run.frenzyLeft = 0
    run.stormLeft = 0
    run.boostRoom = 0
  }
  return base + allow
}

export function liveRate(run: RunState, now: number): number {
  return autoPayout(run) + rollingClicks(run.clickTimes, now) * clickPayout(run)
}

export function baseRate(run: RunState, now: number): number {
  return (run.autoBps + rollingClicks(run.clickTimes, now) * (run.clickPower + run.autoBps * (synergyPct(run) / 100))) * prodBoost()
}

export function ownedTotal(run: RunState): number {
  let n = 0
  for (let i = 0; i < run.upgrades.length; i++) n += run.upgrades[i]
  return n
}

export function shownPower(run: RunState, index: number): number {
  const def = UPGRADES[index]
  const owned = run.upgrades[index]
  let mul = owned > 0 ? milestoneMult(owned) : 1
  let unit = 1
  let kindMul = 1
  let yeast = 0
  for (let i = 0; i < RECIPES.length; i++) {
    if (!recipeActive(run.recipes, run.level, i)) continue
    const r = RECIPES[i]
    if (r.kind === 'unit' && r.unit === index) unit *= r.value
    else if (r.kind === def.kind) kindMul *= r.value
    else if (r.kind === 'yeast') yeast += r.value
  }
  let power = def.power * mul * unit * kindMul
  if (def.kind === 'auto' && yeast > 0) power *= 1 + (yeast / 100) * ownedTotal(run)
  if (def.kind === 'auto' && hasPerk(run.perks, PERK_AUTO)) power *= 1.12
  return power * weightMult(run.weights) * prodBoost()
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
    if (!recipeActive(run.recipes, run.level, i)) continue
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
  if (hasPerk(run.perks, PERK_AUTO)) auto *= 1.12
  const boost = weightMult(run.weights)
  run.clickPower = click * boost
  run.autoBps = auto * boost
}
