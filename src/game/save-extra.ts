import { decodeSaveV8 } from './save-v8'

export const SAVE_BAK_KEY = 'bma.save.bak'
export const SAVE_EXTRA_KEY = 'bma.meta'

let saveHeld = false

export function saveReadable(raw: string, reduced: boolean, now: number): boolean {
  return decodeSaveV8(raw, reduced, now) !== null
}

export function holdSave(): void {
  saveHeld = true
}

export function releaseSave(): void {
  saveHeld = false
}

export function saveIsHeld(): boolean {
  return saveHeld
}

export function backupSave(raw: string): boolean {
  try {
    const existing = localStorage.getItem(SAVE_BAK_KEY)
    if (!existing) {
      localStorage.setItem(SAVE_BAK_KEY, raw)
      return localStorage.getItem(SAVE_BAK_KEY) === raw
    }
    if (existing === raw) return true
    const slot = SAVE_BAK_KEY + '.' + Date.now()
    localStorage.setItem(slot, raw)
    return localStorage.getItem(slot) === raw
  } catch {
    return false
  }
}

export function readExtra(): void {
  try {
    const raw = localStorage.getItem(SAVE_EXTRA_KEY)
    if (!raw) return
    JSON.parse(raw)
  } catch { }
}

export function writeExtra(): void {
  try {
    let extra: Record<string, unknown> = { v: 1 }
    const raw = localStorage.getItem(SAVE_EXTRA_KEY)
    if (raw) {
      const data = JSON.parse(raw) as Record<string, unknown>
      if (data && typeof data === 'object' && !Array.isArray(data)) extra = { ...data, v: 1 }
    }
    localStorage.setItem(SAVE_EXTRA_KEY, JSON.stringify(extra))
  } catch { }
}
