export const LEVEL_COUNT = 10

export const TARGETS = [
  6, 140, 700, 2000, 7000,
  14000, 36000, 64000, 110000, 260000
] as const

export const QUOTAS = [
  450, 18000, 110000, 330000, 1120000,
  2400000, 5300000, 11200000, 21000000, 39000000
] as const

export const LEVEL_KEYS = [
  'stand', 'street', 'block', 'city', 'country',
  'asia', 'orbit', 'system', 'cluster', 'galaxy'
] as const

export type LevelKey = typeof LEVEL_KEYS[number]

export function targetOf(level: number): number {
  const i = Math.max(1, Math.min(LEVEL_COUNT, level)) - 1
  return TARGETS[i]
}

export function quotaOf(level: number): number {
  const i = Math.max(1, Math.min(LEVEL_COUNT, level)) - 1
  return QUOTAS[i]
}

export function clampLevel(level: number): number {
  if (level < 1) return 1
  if (level > LEVEL_COUNT) return LEVEL_COUNT
  return level | 0
}

export function biomeOf(level: number): 'stand' | 'street' | 'land' | 'planet' | 'galaxy' {
  if (level <= 1) return 'stand'
  if (level <= 3) return 'street'
  if (level <= 6) return 'land'
  if (level <= 8) return 'planet'
  return 'galaxy'
}
