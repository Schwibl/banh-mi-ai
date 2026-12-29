import { decodeSaveV8 } from './save-v8'

export const SAVE_BAK_KEY = 'bma.save.bak'
export const SAVE_EXTRA_KEY = 'bma.meta'
const SAVE_BAK_SLOTS = 3

let saveHeld = false
let saveCopied = false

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

export function noteSaveCopy(ok: boolean): void {
  saveCopied = ok
}

export function saveWasCopied(): boolean {
  return saveCopied
}

function bakSlots(): string[] {
  const keys: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(SAVE_BAK_KEY + '.')) keys.push(key)
  }
  return keys.sort()
}

function bakHas(raw: string): boolean {
  if (localStorage.getItem(SAVE_BAK_KEY) === raw) return true
  for (const key of bakSlots()) {
    if (localStorage.getItem(key) === raw) return true
  }
  return false
}

export function backupSave(raw: string): boolean {
  try {
    const existing = localStorage.getItem(SAVE_BAK_KEY)
    if (!existing) {
      localStorage.setItem(SAVE_BAK_KEY, raw)
      return localStorage.getItem(SAVE_BAK_KEY) === raw
    }
    if (bakHas(raw)) return true
    const slots = bakSlots()
    const slot = slots.length < SAVE_BAK_SLOTS
      ? SAVE_BAK_KEY + '.' + Date.now()
      : slots[0]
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
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        if (typeof data.v === 'number' && data.v !== 1) return
        extra = { ...data, v: 1 }
      }
    }
    localStorage.setItem(SAVE_EXTRA_KEY, JSON.stringify(extra))
  } catch { }
}
