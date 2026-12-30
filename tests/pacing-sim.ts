import { applyClick, applyGolden, applyTick } from '../src/game/actions'
import { applyCam, worldToScreen } from '../src/game/camera'
import { damageAt } from '../src/game/combat'
import { scheduleGolden, stepGolden } from '../src/game/golden'
import { hitWorld, nearestLive } from '../src/game/hit'
import { ST_HIT, ST_LIVE } from '../src/game/kinds'
import { canAdvance } from '../src/game/progression'
import { pickAutoTarget, replenish } from '../src/game/replenish'
import { resetWorld } from '../src/game/spawn'
import { applyOffline } from '../src/game/offline'
import { applyRunPrestige } from '../src/game/prestige'
import { emptySave } from '../src/game/state'
import { stepWorld } from '../src/game/step'
import { createWorld } from '../src/game/world'
import { noteFast, noteReturn, resetAchExtra } from '../src/game/ach-store'
import { setMilkFromBits } from '../src/game/ach-milk'
import { resetBuyWait, shopTick, type BuyStyle } from './pacing-buy'
import { mulberry, pickAim, syncWorld } from './pacing-world'

export type PaceMap = { mobile: boolean; cssW: number; cssH: number }

export const DESK_MAP: PaceMap = { mobile: false, cssW: 1200, cssH: 720 }
export const PHONE_MAP: PaceMap = { mobile: true, cssW: 364, cssH: 426 }

export type PaceResult = {
  times: number[]
  total: number
  stalled: boolean
  level: number
  lifetime: number
  recipes: number
  achLo: number
  achHi: number
}

export type PaceOpts = {
  naive?: boolean
  style?: BuyStyle
  goldens?: boolean
  seed?: number
  map?: PaceMap
  aim?: 'live' | 'bake' | 'tap'
  weights?: number
  perks?: number
  recipes?: number
  offlineMs?: number
  achLo?: number
  achHi?: number
  reboots?: number
}

export function simulatePace(cps: number, buy: boolean, maxMs = 40 * 60 * 1000, sameSpot = false, naive = false, opts: PaceOpts = {}): PaceResult {
  const style: BuyStyle = opts.style ?? (naive || opts.naive ? 'naive' : 'smart')
  const map = opts.map ?? DESK_MAP
  const cssW = map.cssW
  const cssH = map.cssH
  resetBuyWait()
  resetAchExtra()
  const seed = opts.seed ?? 1
  const rand = mulberry(seed)
  const critRand = mulberry(seed ^ 0x51ed)
  const save = emptySave(true)
  save.hasRun = true
  save.achievements = opts.achLo ?? 0
  save.achHi = opts.achHi ?? 0
  setMilkFromBits({ lo: save.achievements, hi: save.achHi })
  save.meta.weightsTotal = opts.weights ?? 0
  save.meta.weights = opts.weights ?? 0
  save.meta.perks = opts.perks ?? 0
  save.meta.reboots = opts.reboots ?? 0
  applyRunPrestige(save, opts.recipes ?? 0)
  if (opts.offlineMs && opts.offlineMs > 0) {
    save.meta.lastSeen = 1
    applyOffline(save, 1 + opts.offlineMs)
    noteReturn()
  }
  const w = createWorld(map.mobile, true)
  resetWorld(w, save.run.level)
  applyCam(w, save.run.level, 0, cssW, cssH)
  replenish(w, true)
  if (opts.goldens) scheduleGolden(save.run, rand)
  let now = 0
  let clickAcc = 0
  let buyAcc = 0
  let autoAt = 0
  const times: number[] = []
  let levelStart = 0
  let lastLevel = save.run.level
  let finished = false
  const cues: { x: number; y: number; word: number }[] = []
  let aimX = cssW / 2
  let aimY = cssH / 2
  while (now < maxMs) {
    now += 50
    applyTick(save, now, 50, 0)
    if (opts.goldens) {
      stepGolden(save.run, 50, rand)
      if (save.run.goldenLifeMs > 0) applyGolden(save, now, rand)
    }
    applyCam(w, save.run.level, Math.min(0.03, save.run.levelBakes / 200), cssW, cssH)
    stepWorld(w, 0.05, cues)
    if (save.run.autoBps > 0 && now - autoAt >= 700) {
      const autoIdx = pickAutoTarget(w)
      if (autoIdx >= 0) { autoAt = now; damageAt(w, autoIdx, 1) }
    }
    clickAcc += 50
    while (clickAcc >= 1000 / cps) {
      clickAcc -= 1000 / cps
      const aim = opts.aim ?? 'live'
      if (aim === 'bake') {
        const idx = nearestLive(w, cssW, cssH)
        if (idx < 0) {
          replenish(w, true)
          continue
        }
        const hit = damageAt(w, idx, save.run.clickPower)
        if (hit.hit) applyClick(save, now, 0, hit.points, hit.baked, critRand)
        replenish(w, true)
        continue
      }
      if (aim === 'tap') {
        const live: number[] = []
        for (let i = 0; i < w.count; i++) {
          if (w.state[i] === ST_LIVE || w.state[i] === ST_HIT) live.push(i)
        }
        if (!live.length) {
          replenish(w, true)
          continue
        }
        const idx = live[(rand() * live.length) | 0]
        const p = worldToScreen(w, w.x[idx], w.y[idx], cssW, cssH)
        aimX = p.x
        aimY = p.y
      } else if (!sameSpot) {
        let idx = pickAim(w, false)
        if (idx < 0) {
          replenish(w, true)
          idx = pickAim(w, true)
        }
        if (idx >= 0) {
          const p = worldToScreen(w, w.x[idx], w.y[idx], cssW, cssH)
          aimX = p.x
          aimY = p.y
        }
      }
      const hitIdx = hitWorld(w, aimX, aimY, cssW, cssH)
      if (hitIdx < 0) continue
      const hit = damageAt(w, hitIdx, save.run.clickPower)
      if (hit.hit) applyClick(save, now, 0, hit.points, hit.baked, critRand)
      replenish(w, true)
    }
    if (buy) {
      buyAcc += 50
      if (buyAcc >= (style === 'ten' ? 1500 : 500)) {
        buyAcc = 0
        shopTick(save, now, style, cps)
      }
    }
    if (save.run.level !== lastLevel) {
      const spent = now - levelStart
      times.push(spent / 1000)
      noteFast(spent)
      levelStart = now
      lastLevel = save.run.level
      syncWorld(w, lastLevel, cssW, cssH)
    }
    if (save.run.level === 10 && canAdvance(save.run, now)) {
      const spent = now - levelStart
      times.push(spent / 1000)
      noteFast(spent)
      finished = true
      break
    }
  }
  const total = times.reduce((a, b) => a + b, 0)
  return {
    times,
    total,
    stalled: !finished,
    level: save.run.level,
    lifetime: save.meta.lifetime,
    recipes: save.run.recipes,
    achLo: save.achievements,
    achHi: save.achHi
  }
}
