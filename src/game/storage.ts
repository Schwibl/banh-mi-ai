import { SAVE_KEY } from './save-codec'
import { decodeSaveV8, encodeSaveV8 } from './save-v8'
import { stampSeen } from './ledger'
import { emptySave, type SaveState } from './state'

export type LoadedSave = {
  save: SaveState
  found: boolean
}

export function loadSave(reduced: boolean, now: number): LoadedSave {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return { save: emptySave(reduced), found: false }
    return { save: decodeSaveV8(raw, reduced, now) ?? emptySave(reduced), found: true }
  } catch {
    return { save: emptySave(reduced), found: false }
  }
}

export function persistSave(save: SaveState): string {
  stampSeen(save, Date.now())
  const packed = encodeSaveV8(save)
  try { localStorage.setItem(SAVE_KEY, packed) } catch { }
  return packed
}
