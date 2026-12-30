import { loadAchExtra, persistAchExtra, setAchBits } from './ach-store'
import { legacyMask, maskBits } from './achievements'
import { SAVE_KEY } from './save-codec'
import { decodeSaveV8, encodeSaveV8 } from './save-v8'
import { backupSave, holdSave, noteSaveCopy, readExtra, releaseSave, saveIsHeld, saveReadable, writeExtra } from './save-extra'
import { stampSeen } from './ledger'
import { emptySave, type SaveState } from './state'

export type LoadedSave = {
  save: SaveState
  found: boolean
  held: boolean
}

export function currentSaveReadable(reduced: boolean, now: number): boolean {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    return !!raw && saveReadable(raw, reduced, now)
  } catch {
    return false
  }
}

function takeBits(save: SaveState): void {
  const extra = loadAchExtra(save.achievements)
  save.achievements = extra.bits.lo >>> 0
  save.achHi = extra.bits.hi >>> 0
}

export function loadSave(reduced: boolean, now: number): LoadedSave {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) {
      releaseSave()
      noteSaveCopy(false)
      const save = emptySave(reduced)
      takeBits(save)
      return { save, found: false, held: false }
    }
    const save = decodeSaveV8(raw, reduced, now)
    if (!save) {
      noteSaveCopy(backupSave(raw))
      holdSave()
      const fresh = emptySave(reduced)
      takeBits(fresh)
      return { save: fresh, found: false, held: true }
    }
    releaseSave()
    noteSaveCopy(false)
    readExtra()
    takeBits(save)
    return { save, found: true, held: false }
  } catch {
    const save = emptySave(reduced)
    try { takeBits(save) } catch { }
    return { save, found: false, held: saveIsHeld() }
  }
}

export function persistSave(save: SaveState, force = false): string {
  stampSeen(save, Date.now())
  const bits = maskBits({ lo: save.achievements >>> 0, hi: (save.achHi ?? 0) >>> 0 })
  setAchBits(bits)
  persistAchExtra()
  save.achievements = legacyMask(bits)
  const packed = encodeSaveV8(save)
  save.achievements = bits.lo
  if (saveIsHeld() && !force) return packed
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw && !saveReadable(raw, save.reduced, Date.now())) {
      const copied = backupSave(raw)
      noteSaveCopy(copied)
      if (!copied && !force) {
        holdSave()
        return packed
      }
    }
    localStorage.setItem(SAVE_KEY, packed)
    writeExtra()
  } catch { }
  return packed
}
