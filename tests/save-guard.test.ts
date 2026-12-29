import { afterEach, describe, expect, it } from 'vitest'
import { SAVE_KEY } from '../src/game/save-codec'
import { SAVE_BAK_KEY, SAVE_EXTRA_KEY, releaseSave, saveIsHeld } from '../src/game/save-extra'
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
  releaseSave()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: prior })
})

describe('save rollback guard', () => {
  it('keeps an unreadable save under the backup key and starts fresh', () => {
    const store = memoryStore()
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
    store.setItem(SAVE_KEY, 'broken-save')
    const loaded = loadSave(false, 10)
    expect(loaded.found).toBe(false)
    expect(loaded.held).toBe(true)
    expect(loaded.save.hasRun).toBe(false)
    expect(store.getItem(SAVE_KEY)).toBe('broken-save')
    expect(store.getItem(SAVE_BAK_KEY)).toBe('broken-save')
    persistSave(loaded.save)
    expect(store.getItem(SAVE_KEY)).toBe('broken-save')
    releaseSave()
    persistSave(loaded.save)
    expect(store.getItem(SAVE_KEY)).toBe(encodeSaveV8(loaded.save))
  })

  it('keeps the first backup and writes a later copy to a second slot', () => {
    const store = memoryStore()
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
    store.setItem(SAVE_BAK_KEY, 'first-copy')
    store.setItem(SAVE_KEY, 'broken-save')
    loadSave(false, 10)
    expect(store.getItem(SAVE_BAK_KEY)).toBe('first-copy')
    const extra = [...Array(store.length).keys()].map((i) => store.key(i)).filter((key) => key && key.startsWith(SAVE_BAK_KEY + '.'))
    expect(extra.length).toBe(1)
    expect(store.getItem(extra[0]!)).toBe('broken-save')
    loadSave(false, 11)
    const again = [...Array(store.length).keys()].map((i) => store.key(i)).filter((key) => key && key.startsWith(SAVE_BAK_KEY + '.'))
    expect(again.length).toBe(1)
  })

  it('caps extra backup slots at 3 and replaces the oldest extra copy', () => {
    const store = memoryStore()
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
    store.setItem(SAVE_BAK_KEY, 'first-copy')
    store.setItem(SAVE_BAK_KEY + '.1', 'slot-a')
    store.setItem(SAVE_BAK_KEY + '.2', 'slot-b')
    store.setItem(SAVE_BAK_KEY + '.3', 'slot-c')
    store.setItem(SAVE_KEY, 'broken-save')
    loadSave(false, 10)
    expect(store.getItem(SAVE_BAK_KEY)).toBe('first-copy')
    const extra = [...Array(store.length).keys()].map((i) => store.key(i)).filter((key) => key && key.startsWith(SAVE_BAK_KEY + '.'))
    expect(extra.length).toBe(3)
    expect(store.getItem(SAVE_BAK_KEY + '.1')).toBe('broken-save')
    expect(store.getItem(SAVE_BAK_KEY + '.2')).toBe('slot-b')
    expect(store.getItem(SAVE_BAK_KEY + '.3')).toBe('slot-c')
  })

  it('skips overwriting bm1 when the backup write fails', () => {
    const store = memoryStore()
    const write = store.setItem.bind(store)
    store.setItem = (key: string, value: string) => {
      if (key === SAVE_BAK_KEY || key.startsWith(SAVE_BAK_KEY + '.')) throw new Error('full')
      write(key, value)
    }
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
    store.setItem(SAVE_KEY, 'broken-save')
    const loaded = loadSave(false, 10)
    expect(loaded.held).toBe(true)
    expect(store.getItem(SAVE_KEY)).toBe('broken-save')
    expect(store.getItem(SAVE_BAK_KEY)).toBe(null)
    releaseSave()
    persistSave(loaded.save)
    expect(store.getItem(SAVE_KEY)).toBe('broken-save')
    expect(saveIsHeld()).toBe(true)
    persistSave(loaded.save, true)
    expect(store.getItem(SAVE_KEY)).toBe(encodeSaveV8(loaded.save))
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

  it('preserves unknown bma.meta fields on save', () => {
    const store = memoryStore()
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
    store.setItem(SAVE_EXTRA_KEY, '{"v":1,"keep":"yes"}')
    const save = emptySave(true)
    save.hasRun = true
    persistSave(save)
    const extra = JSON.parse(store.getItem(SAVE_EXTRA_KEY)!) as { v: number, keep: string }
    expect(extra.v).toBe(1)
    expect(extra.keep).toBe('yes')
  })

  it('keeps a future bma.meta version unchanged', () => {
    const store = memoryStore()
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
    store.setItem(SAVE_EXTRA_KEY, '{"v":2,"keep":"later"}')
    const save = emptySave(true)
    save.hasRun = true
    persistSave(save)
    expect(store.getItem(SAVE_EXTRA_KEY)).toBe('{"v":2,"keep":"later"}')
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
