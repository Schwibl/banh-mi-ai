import { hasPerk, PERK_OFFLINE } from './prestige'
import type { SaveState } from './state'

export const OFFLINE_CAP_MS = 4 * 60 * 60 * 1000
export const OFFLINE_MIN_MS = 30000

export function offlineCapMs(save: SaveState): number {
  return hasPerk(save.meta.perks, PERK_OFFLINE) ? OFFLINE_CAP_MS * 2 : OFFLINE_CAP_MS
}

export function offlineGain(save: SaveState, now: number): number {
  if (!save.hasRun) return 0
  if (save.meta.lastSeen <= 0) return 0
  const away = Math.max(0, now - save.meta.lastSeen)
  if (away < OFFLINE_MIN_MS) return 0
  const used = Math.min(away, offlineCapMs(save))
  const rate = Math.max(0, save.run.autoBps) * 0.5
  return rate * (used / 1000)
}

export function applyOffline(save: SaveState, now: number): number {
  const gain = offlineGain(save, now)
  save.meta.lastSeen = now
  if (gain <= 0) return 0
  save.run.total += gain
  save.meta.lifetime += gain
  return gain
}
