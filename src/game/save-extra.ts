import { decodeSaveV8 } from './save-v8'

export const SAVE_BAK_KEY = 'bma.save.bak'
export const SAVE_EXTRA_KEY = 'bma.meta'

export function saveReadable(raw: string, reduced: boolean, now: number): boolean {
  return decodeSaveV8(raw, reduced, now) !== null
}

export function backupSave(raw: string): void {
  try { localStorage.setItem(SAVE_BAK_KEY, raw) } catch { }
}

export function readExtra(): void {
  try {
    const raw = localStorage.getItem(SAVE_EXTRA_KEY)
    if (!raw) return
    const data = JSON.parse(raw) as { v?: number }
    if (!data || data.v !== 1) return
  } catch { }
}

export function writeExtra(): void {
  try { localStorage.setItem(SAVE_EXTRA_KEY, JSON.stringify({ v: 1 })) } catch { }
}
