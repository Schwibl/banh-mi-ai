export const LEVEL_COUNT = 20

export const TARGETS = [
  16, 92, 220, 410, 700,
  1100, 1640, 2360, 3320, 4540,
  6080, 8000, 10400, 13300, 16800,
  21000, 26000, 32000, 39000, 44500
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
