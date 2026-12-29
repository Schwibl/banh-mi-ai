import { SAVE_KEY } from './save-codec'
import { decodeSaveV8, encodeSaveV8 } from './save-v8'
import { backupSave, readExtra, saveReadable, writeExtra } from './save-extra'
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
    const save = decodeSaveV8(raw, reduced, now)
    if (!save) {
      backupSave(raw)
      return { save: emptySave(reduced), found: false }
    }
    readExtra()
    return { save, found: true }
  } catch {
    return { save: emptySave(reduced), found: false }
  }
}

export function persistSave(save: SaveState): string {
  stampSeen(save, Date.now())
  const packed = encodeSaveV8(save)
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw && !saveReadable(raw, save.reduced, Date.now())) backupSave(raw)
    localStorage.setItem(SAVE_KEY, packed)
    writeExtra()
  } catch { }
  return packed
}
