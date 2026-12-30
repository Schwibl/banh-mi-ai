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
  | 'clicks2k'
  | 'clicks10k'
  | 'earn1k'
  | 'earn1m'
  | 'earn1b'
  | 'level1'
  | 'level3'
  | 'level5'
  | 'level7'
  | 'level9'
  | 'own10'
  | 'own50'
  | 'own100'
  | 'gold1'
  | 'gold10'
  | 'recipe1'
  | 'recipe10'
  | 'recipeAll'
  | 'reboot1'
  | 'reboot5'
  | 'offline1'
  | 'fast30'
  | 'sea50'
  | 'zero100'

export type AchBits = {
  lo: number
  hi: number
}

export const ACHIEVEMENTS: AchId[] = [
  'first', 'clicks50', 'clicks500', 'upgrade', 'auto', 'chaos',
  'level2', 'level4', 'level6', 'level8', 'level10',
  'destroy', 'speed', 'power', 'win', 'crumb',
  'clicks2k', 'clicks10k', 'earn1k', 'earn1m', 'earn1b',
  'level1', 'level3', 'level5', 'level7', 'level9',
  'own10', 'own50', 'own100', 'gold1', 'gold10',
  'recipe1', 'recipe10', 'recipeAll', 'reboot1', 'reboot5',
  'offline1', 'fast30', 'sea50', 'zero100'
]

export const LEGACY_ACH_COUNT = 16

export function emptyBits(): AchBits {
  return { lo: 0, hi: 0 }
}

export function bitsFromLo(lo: number): AchBits {
  return { lo: lo >>> 0, hi: 0 }
}

export function cloneBits(bits: AchBits): AchBits {
  return { lo: bits.lo >>> 0, hi: bits.hi >>> 0 }
}

export function achIndex(id: AchId): number {
  return ACHIEVEMENTS.indexOf(id)
}

export function hasAch(bits: AchBits | number, id: AchId): boolean {
  const b = typeof bits === 'number' ? bitsFromLo(bits) : bits
  const i = achIndex(id)
  if (i < 0) return false
  if (i < 32) return ((b.lo >>> i) & 1) !== 0
  return ((b.hi >>> (i - 32)) & 1) !== 0
}

export function grantAchBits(bits: AchBits, id: AchId): AchBits {
  const i = achIndex(id)
  if (i < 0) return cloneBits(bits)
  if (i < 32) return { lo: (bits.lo | (1 << i)) >>> 0, hi: bits.hi >>> 0 }
  return { lo: bits.lo >>> 0, hi: (bits.hi | (1 << (i - 32))) >>> 0 }
}

export function grantAch(bits: number, id: AchId): number {
  const i = achIndex(id)
  if (i < 0 || i >= 32) return bits >>> 0
  return (bits | (1 << i)) >>> 0
}

export function countAch(bits: AchBits | number): number {
  const b = typeof bits === 'number' ? bitsFromLo(bits) : bits
  let n = 0
  let lo = b.lo >>> 0
  let hi = b.hi >>> 0
  while (lo) {
    n += lo & 1
    lo >>>= 1
  }
  while (hi) {
    n += hi & 1
    hi >>>= 1
  }
  return n
}

export const ACH_HI_MASK = ACHIEVEMENTS.length > 32 ? ((1 << (ACHIEVEMENTS.length - 32)) - 1) >>> 0 : 0

export function maskBits(bits: AchBits): AchBits {
  return { lo: bits.lo >>> 0, hi: (bits.hi >>> 0) & ACH_HI_MASK }
}

export function mergeBits(a: AchBits, b: AchBits): AchBits {
  return maskBits({ lo: (a.lo | b.lo) >>> 0, hi: (a.hi | b.hi) >>> 0 })
}

export function bitsEqual(a: AchBits, b: AchBits): boolean {
  return (a.lo >>> 0) === (b.lo >>> 0) && (a.hi >>> 0) === (b.hi >>> 0)
}

export function legacyMask(bits: AchBits): number {
  return bits.lo & ((1 << LEGACY_ACH_COUNT) - 1)
}

export { evaluateAchievements, type AchContext } from './ach-eval'
