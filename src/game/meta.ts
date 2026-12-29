export type MetaState = {
  lifetime: number
  clicks: number
  playMs: number
  goldens: number
  reboots: number
  weights: number
  weightsTotal: number
  perks: number
  bestRunMs: number
  fastestLevelMs: number
  lastSeen: number
  won: number
  keptRecipes: number
  pendingWeights: number
  levelPlayMs: number
  offlinePaid: number
}

export function emptyMeta(): MetaState {
  return {
    lifetime: 0,
    clicks: 0,
    playMs: 0,
    goldens: 0,
    reboots: 0,
    weights: 0,
    weightsTotal: 0,
    perks: 0,
    bestRunMs: 0,
    fastestLevelMs: 0,
    lastSeen: 0,
    won: 0,
    keptRecipes: 0,
    pendingWeights: 0,
    levelPlayMs: 0,
    offlinePaid: 0
  }
}

export function cloneMeta(meta: MetaState): MetaState {
  return {
    lifetime: meta.lifetime,
    clicks: meta.clicks,
    playMs: meta.playMs,
    goldens: meta.goldens,
    reboots: meta.reboots,
    weights: meta.weights,
    weightsTotal: meta.weightsTotal,
    perks: meta.perks,
    bestRunMs: meta.bestRunMs,
    fastestLevelMs: meta.fastestLevelMs,
    lastSeen: meta.lastSeen,
    won: meta.won,
    keptRecipes: meta.keptRecipes,
    pendingWeights: meta.pendingWeights,
    levelPlayMs: meta.levelPlayMs,
    offlinePaid: meta.offlinePaid
  }
}

export function validMeta(meta: MetaState): boolean {
  const nums = [
    meta.lifetime, meta.clicks, meta.playMs, meta.goldens, meta.reboots,
    meta.weights, meta.weightsTotal, meta.perks, meta.bestRunMs, meta.fastestLevelMs, meta.lastSeen,
    meta.keptRecipes, meta.pendingWeights, meta.levelPlayMs, meta.offlinePaid
  ]
  for (const n of nums) {
    if (!Number.isFinite(n) || n < 0) return false
  }
  if (!Number.isInteger(meta.perks) || meta.perks > 63) return false
  if (!Number.isInteger(meta.keptRecipes) || meta.keptRecipes >= (1 << 26)) return false
  if (!Number.isInteger(meta.pendingWeights)) return false
  if (!Number.isInteger(meta.levelPlayMs)) return false
  if (meta.won !== 0 && meta.won !== 1) return false
  if (meta.weights > meta.weightsTotal) return false
  return true
}
