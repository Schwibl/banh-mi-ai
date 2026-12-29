import { SAVE_KEY } from './save-codec'
import { decodeSaveV8, encodeSaveV8 } from './save-v8'
import { backupSave, holdSave, readExtra, releaseSave, saveIsHeld, saveReadable, writeExtra } from './save-extra'
import { stampSeen } from './ledger'
import { emptySave, type SaveState } from './state'

export type LoadedSave = {
  save: SaveState
  found: boolean
  held: boolean
}

export function loadSave(reduced: boolean, now: number): LoadedSave {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) {
      releaseSave()
      return { save: emptySave(reduced), found: false, held: false }
    }
    const save = decodeSaveV8(raw, reduced, now)
    if (!save) {
      backupSave(raw)
      holdSave()
      return { save: emptySave(reduced), found: false, held: true }
    }
    releaseSave()
    readExtra()
    return { save, found: true, held: false }
  } catch {
    return { save: emptySave(reduced), found: false, held: saveIsHeld() }
  }
}

export function persistSave(save: SaveState): string {
  stampSeen(save, Date.now())
  const packed = encodeSaveV8(save)
  if (saveIsHeld()) return packed
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw && !saveReadable(raw, save.reduced, Date.now())) {
      if (!backupSave(raw)) {
        holdSave()
        return packed
      }
    }
    localStorage.setItem(SAVE_KEY, packed)
    writeExtra()
  } catch { }
  return packed
}
