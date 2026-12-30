export const LEVEL_COUNT = 10

export const TARGETS = [
  6, 140, 640, 1400, 6000,
  14000, 45000, 80000, 98000, 220000
] as const

export const QUOTAS = [
  860, 20000, 116000, 338000, 2500000,
  8200000, 23000000, 44000000, 60000000, 86000000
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
