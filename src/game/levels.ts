export const LEVEL_COUNT = 20

export const TARGETS = [
  18, 42, 70, 105, 150,
  210, 290, 400, 540, 740,
  1000, 1360, 1920, 2720, 3840,
  5420, 7660, 10800, 14800, 19000
] as const

export const LEVEL_KEYS = [
  'stand', 'sidewalk', 'market', 'block', 'avenue',
  'street', 'hood', 'city', 'region', 'country',
  'continent', 'ocean', 'sky', 'orbit', 'planet',
  'moons', 'system', 'stars', 'arm', 'galaxy'
] as const

export type LevelKey = typeof LEVEL_KEYS[number]

export function targetOf(level: number): number {
  const i = Math.max(1, Math.min(LEVEL_COUNT, level)) - 1
  return TARGETS[i]
}

export function clampLevel(level: number): number {
  if (level < 1) return 1
  if (level > LEVEL_COUNT) return LEVEL_COUNT
  return level | 0
}

export function biomeOf(level: number): 'stand' | 'street' | 'land' | 'planet' | 'galaxy' {
  if (level <= 1) return 'stand'
  if (level <= 6) return 'street'
  if (level <= 12) return 'land'
  if (level <= 16) return 'planet'
  return 'galaxy'
}
