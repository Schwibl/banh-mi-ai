import { afterEach, describe, expect, it } from 'vitest'
import { SAVE_KEY } from '../src/game/save-codec'
import { SAVE_BAK_KEY, SAVE_EXTRA_KEY } from '../src/game/save-extra'
import { emptySave } from '../src/game/state'
import { loadSave, persistSave } from '../src/game/storage'
import { applyOffline } from '../src/game/offline'
import { encodeSaveV8 } from '../src/game/save-v8'

function memoryStore(): Storage {
  const data = new Map<string, string>()
  return {
    get length() { return data.size },
    clear() { data.clear() },
    getItem(key: string) { return data.has(key) ? data.get(key)! : null },
    key(index: number) { return [...data.keys()][index] ?? null },
    removeItem(key: string) { data.delete(key) },
    setItem(key: string, value: string) { data.set(key, String(value)) }
  }
}

const prior = globalThis.localStorage

afterEach(() => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: prior })
})

describe('save rollback guard', () => {
  it('keeps an unreadable save under the backup key and starts fresh', () => {
    const store = memoryStore()
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
    store.setItem(SAVE_KEY, 'broken-save')
    const loaded = loadSave(false, 10)
    expect(loaded.found).toBe(false)
    expect(loaded.save.hasRun).toBe(false)
    expect(store.getItem(SAVE_KEY)).toBe('broken-save')
    expect(store.getItem(SAVE_BAK_KEY)).toBe('broken-save')
  })

  it('writes future meta under a separate key and still loads the 73 byte save', () => {
    const store = memoryStore()
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
    const save = emptySave(true)
    save.hasRun = true
    save.meta.lifetime = 42
    persistSave(save)
    expect(store.getItem(SAVE_KEY)).toBe(encodeSaveV8(save))
    expect(store.getItem(SAVE_EXTRA_KEY)).toBe('{"v":1}')
    const loaded = loadSave(true, Date.now())
    expect(loaded.found).toBe(true)
    expect(loaded.save.meta.lifetime).toBe(42)
  })

  it('leaves a slightly future lastSeen alone and clamps only a far future stamp', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 40
    save.meta.lastSeen = 10_000_000
    expect(applyOffline(save, 10_000_000 - 60_000)).toBe(0)
    expect(save.meta.lastSeen).toBe(10_000_000)
    expect(applyOffline(save, 10_000_000 + 10 * 60_000)).toBeGreaterThan(0)
    save.meta.lastSeen = 50_000_000
    expect(applyOffline(save, 10_000_000)).toBe(0)
    expect(save.meta.lastSeen).toBe(10_000_000)
  })
})
