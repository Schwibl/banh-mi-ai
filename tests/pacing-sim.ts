import { applyClick, applyTick, buyUpgrade } from '../src/game/actions'
import { applyCam, worldToScreen } from '../src/game/camera'
import { damageAt } from '../src/game/combat'
import { hitWorld } from '../src/game/hit'
import { ST_HIT, ST_LIVE, ST_POP } from '../src/game/kinds'
import { quotaOf, targetOf } from '../src/game/levels'
import { mapOf } from '../src/game/maps'
import { canAdvance, currentRate } from '../src/game/progression'
import { replenish } from '../src/game/replenish'
import { resetWorld, revealLevel } from '../src/game/spawn'
import { emptySave } from '../src/game/state'
import { stepWorld } from '../src/game/step'
import { buyRecipe } from '../src/game/buy'
import { RECIPES, recipeOwned } from '../src/game/recipes'
import { UPGRADES, upgradeCost } from '../src/game/upgrades'
import { createWorld } from '../src/game/world'

const CSS_W = 1200
const CSS_H = 720

export type PaceResult = {
  times: number[]
  total: number
  stalled: boolean
  level: number
}

function bestRecipe(save: ReturnType<typeof emptySave>): number {
  let best = -1
  let bestCost = 1e18
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i)) continue
    if (save.run.total < r.cost) continue
    if (r.cost < bestCost) {
      bestCost = r.cost
      best = i
    }
  }
  return best
}

function bestBuy(save: ReturnType<typeof emptySave>): number {
  let best = -1
  let bestScore = -1
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level) continue
    if (save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (save.run.total < cost) continue
    const score = u.power / cost
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  }
  return best
}

function cheapestItem(save: ReturnType<typeof emptySave>): { kind: 'recipe' | 'upgrade'; index: number } | null {
  let best: { kind: 'recipe' | 'upgrade'; index: number } | null = null
  let bestCost = 1e18
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.unlock > save.run.level || recipeOwned(save.run.recipes, i)) continue
    if (save.run.total < r.cost || r.cost >= bestCost) continue
    bestCost = r.cost
    best = { kind: 'recipe', index: i }
  }
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level || save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (save.run.total < cost || cost >= bestCost) continue
    bestCost = cost
    best = { kind: 'upgrade', index: i }
  }
  return best
}

function pickAim(w: ReturnType<typeof createWorld>, preferPop: boolean): number {
  let live = -1
  let pop = -1
  for (let i = 0; i < w.count; i++) {
    const st = w.state[i]
    if (st === ST_POP && pop < 0) pop = i
    if ((st === ST_LIVE || st === ST_HIT) && live < 0) live = i
  }
  if (preferPop && pop >= 0) return pop
  return live >= 0 ? live : pop
}

function syncWorld(w: ReturnType<typeof createWorld>, level: number): void {
  if (mapOf(level) !== w.mapId) {
    resetWorld(w, level)
    applyCam(w, level, 0, CSS_W, CSS_H)
    replenish(w, true)
    return
  }
  revealLevel(w, level)
  applyCam(w, level, 0, CSS_W, CSS_H)
  replenish(w, true)
}

export function simulatePace(cps: number, buy: boolean, maxMs = 40 * 60 * 1000, sameSpot = false, naive = false): PaceResult {
  const save = emptySave(true)
  save.hasRun = true
  const w = createWorld(false, true)
  resetWorld(w, 1)
  applyCam(w, 1, 0, CSS_W, CSS_H)
  replenish(w, true)
  let now = 0
  let clickAcc = 0
  let buyAcc = 0
  const times: number[] = []
  let levelStart = 0
  let lastLevel = 1
  const cues: { x: number; y: number; word: number }[] = []
  let aimX = CSS_W / 2
  let aimY = CSS_H / 2
  while (now < maxMs) {
    now += 50
    applyTick(save, now, 50, 0)
    stepWorld(w, 0.05, cues)
    clickAcc += 50
    while (clickAcc >= 1000 / cps) {
      clickAcc -= 1000 / cps
      if (!sameSpot) {
        let idx = pickAim(w, false)
        if (idx < 0) {
          replenish(w, true)
          idx = pickAim(w, true)
        }
        if (idx >= 0) {
          const p = worldToScreen(w, w.x[idx], w.y[idx], CSS_W, CSS_H)
          aimX = p.x
          aimY = p.y
        }
      }
      const hitIdx = hitWorld(w, aimX, aimY, CSS_W, CSS_H)
      if (hitIdx < 0) continue
      const hit = damageAt(w, hitIdx, save.run.clickPower)
      if (hit.hit) applyClick(save, now, 0, hit.points, hit.baked)
    }
    if (buy) {
      buyAcc += 50
      if (buyAcc >= 500) {
        buyAcc = 0
        if (naive) {
          for (let n = 0; n < 12; n++) {
            const item = cheapestItem(save)
            if (!item) break
            if (item.kind === 'recipe') buyRecipe(save, item.index, now)
            else buyUpgrade(save, item.index, now)
          }
        } else {
          for (let n = 0; n < 4; n++) {
            const rec = bestRecipe(save)
            if (rec < 0) break
            buyRecipe(save, rec, now)
          }
          for (let n = 0; n < 8; n++) {
            const idx = bestBuy(save)
            if (idx < 0) break
            buyUpgrade(save, idx, now)
          }
        }
      }
    }
    if (save.run.level !== lastLevel) {
      times.push((now - levelStart) / 1000)
      levelStart = now
      lastLevel = save.run.level
      syncWorld(w, lastLevel)
    }
    if (save.run.level === 10 && canAdvance(save.run, now)) {
      times.push((now - levelStart) / 1000)
      break
    }
  }
  const total = times.reduce((a, b) => a + b, 0)
  return {
    times,
    total,
    stalled: times.length < 10,
    level: save.run.level
  }
}

export function rateReady(save: ReturnType<typeof emptySave>, now: number): boolean {
  return currentRate(save.run, now) >= targetOf(save.run.level) && save.run.levelEarned >= quotaOf(save.run.level)
}
