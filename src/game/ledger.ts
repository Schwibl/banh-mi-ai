import { refreshPending } from './prestige'
import type { SaveState } from './state'

export function noteGain(save: SaveState, gained: number): void {
  if (gained > 0) save.meta.lifetime += gained
  refreshPending(save)
}

export function noteClick(save: SaveState): void {
  save.meta.clicks++
}

export function notePlay(save: SaveState, dt: number): void {
  if (dt > 0) save.meta.playMs += dt
}

export function noteGolden(save: SaveState): void {
  save.meta.goldens++
}

export function noteLevel(save: SaveState, ms: number): void {
  if (ms <= 0) return
  if (save.meta.fastestLevelMs <= 0 || ms < save.meta.fastestLevelMs) save.meta.fastestLevelMs = ms
}

export function noteWin(save: SaveState, ms: number): void {
  save.meta.won = 1
  if (ms > 0 && (save.meta.bestRunMs <= 0 || ms < save.meta.bestRunMs)) save.meta.bestRunMs = ms
}

export function stampSeen(save: SaveState, now: number): void {
  if (save.meta.lastSeen > now + 5 * 60 * 1000) save.meta.lastSeen = now
  else if (now > save.meta.lastSeen) save.meta.lastSeen = now
}
