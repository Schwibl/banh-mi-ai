export type AchId =
  | 'first'
  | 'clicks50'
  | 'clicks500'
  | 'upgrade'
  | 'auto'
  | 'chaos'
  | 'level2'
  | 'level4'
  | 'level6'
  | 'level8'
  | 'level10'
  | 'destroy'
  | 'speed'
  | 'power'
  | 'win'
  | 'crumb'

export const ACHIEVEMENTS: AchId[] = [
  'first', 'clicks50', 'clicks500', 'upgrade', 'auto', 'chaos',
  'level2', 'level4', 'level6', 'level8', 'level10',
  'destroy', 'speed', 'power', 'win', 'crumb'
]

export function achIndex(id: AchId): number {
  return ACHIEVEMENTS.indexOf(id)
}

export function hasAch(bits: number, id: AchId): boolean {
  const i = achIndex(id)
  return i >= 0 && (bits & (1 << i)) !== 0
}

export function grantAch(bits: number, id: AchId): number {
  const i = achIndex(id)
  if (i < 0) return bits
  return bits | (1 << i)
}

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
}

export function evaluateAchievements(bits: number, ctx: AchContext): { bits: number; unlocked: AchId[] } {
  const unlocked: AchId[] = []
  const tryGrant = (id: AchId, ok: boolean) => {
    if (!ok || hasAch(bits, id)) return
    bits = grantAch(bits, id)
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
  return { bits, unlocked }
}
