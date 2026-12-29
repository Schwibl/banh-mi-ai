import { quotaOf } from './levels'
import { hasPerk, PERK_OFFLINE } from './prestige'
import type { SaveState } from './state'

export const OFFLINE_CAP_MS = 2 * 60 * 60 * 1000
export const OFFLINE_PERK_MS = 8 * 60 * 60 * 1000
export const OFFLINE_MIN_MS = 30000
export const OFFLINE_LEVEL_SHARE = 0.05
export const OFFLINE_PERK_SHARE = 0.12
export const OFFLINE_HOUR_SHARE = 0.025
export const OFFLINE_FUTURE_MS = 5 * 60 * 1000

export function offlineCapMs(save: SaveState): number {
  return hasPerk(save.meta.perks, PERK_OFFLINE) ? OFFLINE_PERK_MS : OFFLINE_CAP_MS
}

export function offlineDialogCapMs(save: SaveState): number {
  const share = hasPerk(save.meta.perks, PERK_OFFLINE) ? OFFLINE_PERK_SHARE : OFFLINE_LEVEL_SHARE
  const fill = (share / OFFLINE_HOUR_SHARE) * 3600000
  return Math.min(offlineCapMs(save), fill)
}

export function clampSeen(save: SaveState, now: number): void {
  if (save.meta.lastSeen > now + OFFLINE_FUTURE_MS) save.meta.lastSeen = now
}

export function offlineAwayMs(save: SaveState, now: number): number {
  if (!save.hasRun) return 0
  if (save.meta.lastSeen <= 0) return 0
  if (now <= save.meta.lastSeen) return 0
  return now - save.meta.lastSeen
}

export function offlineLevelCap(save: SaveState): number {
  const share = hasPerk(save.meta.perks, PERK_OFFLINE) ? OFFLINE_PERK_SHARE : OFFLINE_LEVEL_SHARE
  return quotaOf(save.run.level) * share
}

export function offlineGain(save: SaveState, now: number): number {
  const away = offlineAwayMs(save, now)
  if (away < OFFLINE_MIN_MS) return 0
  const window = offlineCapMs(save)
  const used = Math.min(away, window)
  const rate = Math.max(0, save.run.autoBps) * 0.5
  const raw = rate * (used / 1000)
  const hours = used / 3600000
  const filled = Math.min(offlineLevelCap(save), quotaOf(save.run.level) * OFFLINE_HOUR_SHARE * hours)
  const room = Math.max(0, offlineLevelCap(save) - save.meta.offlinePaid)
  return Math.min(raw, filled, room)
}

export function applyOffline(save: SaveState, now: number): number {
  clampSeen(save, now)
  const gain = offlineGain(save, now)
  if (now > save.meta.lastSeen) save.meta.lastSeen = now
  if (gain <= 0) return 0
  save.run.total += gain
  save.meta.offlinePaid += gain
  return gain
}
