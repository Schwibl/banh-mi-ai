import { SAVE_KEY } from './save-codec'
import { decodeSaveV8, encodeSaveV8 } from './save-v8'
import { stampSeen } from './ledger'
import { emptySave, type SaveState } from './state'

export function loadSave(reduced: boolean, now: number): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return emptySave(reduced)
    return decodeSaveV8(raw, reduced, now) ?? emptySave(reduced)
  } catch {
    return emptySave(reduced)
  }
}

export function persistSave(save: SaveState): string {
  stampSeen(save, Date.now())
  const packed = encodeSaveV8(save)
  try { localStorage.setItem(SAVE_KEY, packed) } catch { }
  return packed
}
