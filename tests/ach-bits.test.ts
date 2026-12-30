import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS, grantAchBits, emptyBits, hasAch, maskBits } from '../src/game/achievements'
import { achKeyHeld, decodeAchExtra, encodeAchExtra, loadAchExtra, persistAchExtra, resetAchExtra, setAchBits, ACH_KEY } from '../src/game/ach-store'
import { decodeSaveV8, encodeSaveV8 } from '../src/game/save-v8'
import { emptySave } from '../src/game/state'
import { grantAch, legacyMask } from '../src/game/achievements'
import { loadSave, persistSave } from '../src/game/storage'
import { SAVE_KEY } from '../src/game/save-codec'

function mockStore(): Map<string, string> {
  const map = new Map<string, string>()
  const stub = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v) },
    removeItem: (k: string) => { map.delete(k) }
  }
  Object.defineProperty(globalThis, 'localStorage', { value: stub, configurable: true })
  return map
}

describe('achievement bitset persistence', () => {
  it('round trips a compact bitset past the original sixteen ids', () => {
    let bits = emptyBits()
    bits = grantAchBits(bits, 'first')
    bits = grantAchBits(bits, 'zero100')
    const packed = encodeAchExtra({ bits, sea: 50, zero: 100, returns: 2, fast: 12000 })
    const loaded = decodeAchExtra(packed)
    expect(loaded?.bits.lo).toBe(bits.lo)
    expect(loaded?.bits.hi).toBe(bits.hi)
    expect(hasAch(loaded!.bits, 'first')).toBe(true)
    expect(hasAch(loaded!.bits, 'zero100')).toBe(true)
    expect(loaded?.sea).toBe(50)
    expect(ACHIEVEMENTS.indexOf('zero100')).toBeGreaterThan(31)
  })

  it('keeps extra bits in a separate key and still loads a version 8 save', () => {
    mockStore()
    resetAchExtra()
    const save = emptySave(true)
    save.hasRun = true
    save.name = 'Chef'
    save.achievements = grantAch(0, 'first')
    const packed = encodeSaveV8(save)
    expect(decodeSaveV8(packed, true, 1)?.achievements).toBe(save.achievements)
    let bits = emptyBits()
    bits = grantAchBits(bits, 'first')
    bits = grantAchBits(bits, 'sea50')
    resetAchExtra()
    loadAchExtra(0)
    loadAchExtra(save.achievements)
    setAchBits(bits)
    persistAchExtra()
    const again = loadAchExtra(save.achievements)
    expect(hasAch(again.bits, 'sea50')).toBe(true)
    expect(localStorage.getItem(ACH_KEY)).toBeTruthy()
    expect(decodeSaveV8(packed, true, 2)?.run.level).toBe(1)
  })

  it('writes only the original sixteen bits into the version 8 save codec', () => {
    mockStore()
    resetAchExtra()
    const save = emptySave(true)
    save.hasRun = true
    save.name = 'Chef'
    let bits = emptyBits()
    bits = grantAchBits(bits, 'first')
    bits = grantAchBits(bits, 'recipe1')
    bits = grantAchBits(bits, 'sea50')
    save.achievements = bits.lo
    save.achHi = bits.hi
    persistSave(save)
    const packed = localStorage.getItem(SAVE_KEY) ?? ''
    const loaded = decodeSaveV8(packed, true, 3)
    expect(loaded?.achievements).toBe(legacyMask(bits))
    expect(hasAch(loaded!.achievements, 'first')).toBe(true)
    expect(hasAch({ lo: loaded!.achievements, hi: 0 }, 'recipe1')).toBe(false)
    expect(save.achievements).toBe(bits.lo)
    expect(save.achHi).toBe(bits.hi)
  })

  it('restores extra bits when the version 8 save is missing', () => {
    mockStore()
    resetAchExtra()
    let bits = emptyBits()
    bits = grantAchBits(bits, 'sea50')
    bits = grantAchBits(bits, 'zero100')
    setAchBits(bits)
    persistAchExtra()
    const loaded = loadSave(true, 4)
    expect(loaded.found).toBe(false)
    expect(hasAch({ lo: loaded.save.achievements, hi: loaded.save.achHi }, 'sea50')).toBe(true)
    expect(hasAch({ lo: loaded.save.achievements, hi: loaded.save.achHi }, 'zero100')).toBe(true)
    persistSave(loaded.save)
    const again = loadAchExtra(0)
    expect(hasAch(again.bits, 'sea50')).toBe(true)
    expect(hasAch(again.bits, 'zero100')).toBe(true)
  })

  it('masks unknown achievement bits and keeps a future extra key', () => {
    mockStore()
    resetAchExtra()
    const masked = maskBits({ lo: 1, hi: 0xFFFF })
    expect(masked.hi).toBe(0xFF)
    localStorage.setItem(ACH_KEY, '2.zz.zz.0.0.0.0')
    const loaded = loadAchExtra(0)
    expect(achKeyHeld()).toBe(true)
    persistAchExtra()
    persistSave(emptySave(true))
    expect(localStorage.getItem(ACH_KEY)).toBe('2.zz.zz.0.0.0.0')
    expect(loaded.bits.lo).toBe(0)
  })

  it('starts when storage throws while reading extra bits', () => {
    const prior = globalThis.localStorage
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem() { throw new Error('blocked') },
        setItem() { throw new Error('blocked') }
      }
    })
    const loaded = loadSave(true, 5)
    expect(loaded.found).toBe(false)
    expect(loaded.save.hasRun).toBe(false)
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: prior })
  })
})
