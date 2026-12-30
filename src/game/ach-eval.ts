import { grantAchBits, hasAch, type AchBits, type AchId } from './achievements'

export type AchContext = {
  clicks: number
  level: number
  clickPower: number
  autoBps: number
  rate: number
  destruction: number
  chaos: number
  won: boolean
  boughtClick: boolean
  boughtAuto: boolean
  lifetime?: number
  lifeClicks?: number
  owned?: number
  goldens?: number
  recipes?: number
  reboots?: number
  returns?: number
  fastMs?: number
  sea?: number
  zero?: number
}

const NONE: AchId[] = []

export function evaluateAchievements(bits: AchBits | number, ctx: AchContext): { bits: AchBits; unlocked: AchId[] } {
  let cur: AchBits = typeof bits === 'number' ? { lo: bits >>> 0, hi: 0 } : { lo: bits.lo >>> 0, hi: bits.hi >>> 0 }
  const unlocked: AchId[] = []
  const tryGrant = (id: AchId, ok: boolean) => {
    if (!ok || hasAch(cur, id)) return
    cur = grantAchBits(cur, id)
    unlocked.push(id)
  }
  tryGrant('first', ctx.clicks >= 1)
  tryGrant('clicks50', ctx.clicks >= 50)
  tryGrant('clicks500', ctx.clicks >= 500)
  tryGrant('upgrade', ctx.boughtClick)
  tryGrant('auto', ctx.boughtAuto)
  tryGrant('chaos', ctx.chaos >= 1)
  tryGrant('level2', ctx.level >= 2)
  tryGrant('level4', ctx.level >= 4)
  tryGrant('level6', ctx.level >= 6)
  tryGrant('level8', ctx.level >= 8)
  tryGrant('level10', ctx.level >= 10)
  tryGrant('destroy', ctx.destruction >= 0.7)
  tryGrant('speed', ctx.rate >= 400)
  tryGrant('power', ctx.clickPower >= 20)
  tryGrant('win', ctx.won)
  tryGrant('crumb', ctx.chaos >= 8)
  tryGrant('clicks2k', ctx.clicks >= 2000)
  tryGrant('clicks10k', (ctx.lifeClicks ?? ctx.clicks) >= 10000)
  tryGrant('earn1k', (ctx.lifetime ?? 0) >= 1000)
  tryGrant('earn1m', (ctx.lifetime ?? 0) >= 1e6)
  tryGrant('earn1b', (ctx.lifetime ?? 0) >= 1e9)
  tryGrant('level1', ctx.level >= 1)
  tryGrant('level3', ctx.level >= 3)
  tryGrant('level5', ctx.level >= 5)
  tryGrant('level7', ctx.level >= 7)
  tryGrant('level9', ctx.level >= 9)
  tryGrant('own10', (ctx.owned ?? 0) >= 10)
  tryGrant('own50', (ctx.owned ?? 0) >= 50)
  tryGrant('own100', (ctx.owned ?? 0) >= 100)
  tryGrant('gold1', (ctx.goldens ?? 0) >= 1)
  tryGrant('gold10', (ctx.goldens ?? 0) >= 10)
  tryGrant('recipe1', (ctx.recipes ?? 0) >= 1)
  tryGrant('recipe10', (ctx.recipes ?? 0) >= 10)
  tryGrant('recipeAll', (ctx.recipes ?? 0) >= 26)
  tryGrant('reboot1', (ctx.reboots ?? 0) >= 1)
  tryGrant('reboot5', (ctx.reboots ?? 0) >= 5)
  tryGrant('offline1', (ctx.returns ?? 0) >= 1)
  tryGrant('fast30', (ctx.fastMs ?? 0) > 0 && (ctx.fastMs ?? 0) <= 30000)
  tryGrant('sea50', (ctx.sea ?? 0) >= 50)
  tryGrant('zero100', (ctx.zero ?? 0) >= 100)
  return { bits: cur, unlocked: unlocked.length ? unlocked : NONE }
}
