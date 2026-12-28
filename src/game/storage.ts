import { decodeSave, encodeSave, SAVE_KEY } from './save-codec'
import { emptySave, type SaveState } from './state'

export function loadSave(reduced: boolean, now: number): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return emptySave(reduced)
    return decodeSave(raw, reduced, now) ?? emptySave(reduced)
  } catch {
    return emptySave(reduced)
  }
}

export function persistSave(save: SaveState): string {
  const packed = encodeSave(save)
  try { localStorage.setItem(SAVE_KEY, packed) } catch { }
  return packed
}
