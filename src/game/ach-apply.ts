import { evaluateAchievements, type AchContext } from './ach-eval'
import { achExtra, achGen, setAchBits } from './ach-store'
import { setMilkFromBits } from './ach-milk'
import { hasAch, type AchBits, type AchId } from './achievements'
import { currentRate } from './progression'
import { recipeCount } from './recipes'
import { ownedTotal } from './stats'
import type { SaveState } from './state'
import { UPGRADES } from './upgrades'

const NONE: AchId[] = []
let seenGen = -1
let lastStamp = -1
let lastLo = 0
let lastHi = 0

export function saveBits(save: SaveState): AchBits {
  return { lo: save.achievements >>> 0, hi: (save.achHi ?? 0) >>> 0 }
}

export function writeBits(save: SaveState, bits: AchBits): void {
  save.achievements = bits.lo >>> 0
  save.achHi = bits.hi >>> 0
  setAchBits(bits)
  setMilkFromBits(bits)
}

function boughtKind(save: SaveState, kind: 'click' | 'auto'): boolean {
  const up = save.run.upgrades
  for (let i = 0; i < up.length; i++) if (up[i] > 0 && UPGRADES[i].kind === kind) return true
  return false
}

export function achContext(save: SaveState, now: number, extra: Partial<AchContext> = {}): AchContext {
  const run = save.run
  const bag = achExtra()
  const bits = saveBits(save)
  return {
    clicks: run.clicks,
    lifeClicks: save.meta.clicks,
    level: run.level,
    clickPower: run.clickPower,
    autoBps: run.autoBps,
    rate: extra.rate ?? (hasAch(bits, 'speed') ? 0 : currentRate(run, now)),
    destruction: extra.destruction ?? run.peakDest,
    chaos: extra.chaos ?? 0,
    won: extra.won ?? save.meta.won === 1,
    boughtClick: extra.boughtClick ?? boughtKind(save, 'click'),
    boughtAuto: extra.boughtAuto ?? boughtKind(save, 'auto'),
    lifetime: save.meta.lifetime,
    owned: hasAch(bits, 'own100') ? 100 : ownedTotal(run),
    goldens: save.meta.goldens,
    recipes: hasAch(bits, 'recipeAll') ? 26 : recipeCount(run.recipes | save.meta.keptRecipes),
    reboots: save.meta.reboots,
    returns: bag.returns,
    fastMs: bag.fast || save.meta.fastestLevelMs,
    sea: bag.sea,
    zero: bag.zero
  }
}

function stampOf(save: SaveState, extra: Partial<AchContext>): number {
  const run = save.run
  const bag = achExtra()
  const life = save.meta.lifetime
  const fastMs = bag.fast || save.meta.fastestLevelMs
  const dest = extra.destruction ?? run.peakDest
  const rate = extra.rate ?? 0
  let s = save.meta.clicks | 0
  s = Math.imul(s, 33) + (run.clicks | 0)
  s = Math.imul(s, 33) + run.level
  s = Math.imul(s, 33) + (run.clickPower >= 20 ? 1 : 0)
  s = Math.imul(s, 33) + (rate >= 400 ? 1 : 0)
  s = Math.imul(s, 33) + (dest >= 0.7 ? 1 : 0)
  s = Math.imul(s, 33) + (extra.chaos ?? 0)
  s = Math.imul(s, 33) + ((extra.won ?? save.meta.won === 1) ? 1 : 0)
  s = Math.imul(s, 33) + (extra.boughtClick ? 1 : 0)
  s = Math.imul(s, 33) + (extra.boughtAuto ? 1 : 0)
  s = Math.imul(s, 33) + (life >= 1e9 ? 3 : life >= 1e6 ? 2 : life >= 1000 ? 1 : 0)
  s = Math.imul(s, 33) + run.recipes
  s = Math.imul(s, 33) + save.meta.keptRecipes
  s = Math.imul(s, 33) + save.meta.goldens
  s = Math.imul(s, 33) + save.meta.reboots
  s = Math.imul(s, 33) + bag.returns
  s = Math.imul(s, 33) + (fastMs > 0 && fastMs <= 30000 ? 1 : 0)
  s = Math.imul(s, 33) + bag.sea
  s = Math.imul(s, 33) + bag.zero
  const up = run.upgrades
  for (let i = 0; i < up.length; i++) s = Math.imul(s, 33) + up[i]
  return s | 0
}

export function applyAchievements(save: SaveState, now: number, extra: Partial<AchContext> = {}): AchId[] {
  const gen = achGen()
  if (gen !== seenGen) {
    seenGen = gen
    lastStamp = -1
  }
  const lo = save.achievements >>> 0
  const hi = (save.achHi ?? 0) >>> 0
  const stamp = stampOf(save, extra)
  if (stamp === lastStamp && lo === lastLo && hi === lastHi) return NONE
  const ctx = achContext(save, now, extra)
  const result = evaluateAchievements({ lo, hi }, ctx)
  lastStamp = stamp
  lastLo = result.bits.lo >>> 0
  lastHi = result.bits.hi >>> 0
  if (result.unlocked.length) writeBits(save, result.bits)
  else setMilkFromBits({ lo, hi })
  return result.unlocked
}
