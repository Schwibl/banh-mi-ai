import { describe, expect, it } from 'vitest'
import { realizeKey, realizeNote } from '../src/game/realize'

const DASH = /[\u002D\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/
const LONG_DASH = /[\u2013\u2014]/

describe('level realization notes', () => {
  it('emits a unique nonempty note for every transition from 2 through 10', () => {
    const en: string[] = []
    const ru: string[] = []
    expect(realizeNote('en', 1)).toBe('')
    expect(realizeKey(1)).toBe('')
    expect(realizeNote('en', 11)).toBe('')
    for (let level = 2; level <= 10; level++) {
      const enText = realizeNote('en', level)
      const ruText = realizeNote('ru', level)
      expect(realizeKey(level)).toBe('r' + level)
      expect(enText.length).toBeGreaterThan(12)
      expect(ruText.length).toBeGreaterThan(12)
      expect(LONG_DASH.test(enText), enText).toBe(false)
      expect(DASH.test(ruText), ruText).toBe(false)
      en.push(enText)
      ru.push(ruText)
    }
    expect(new Set(en).size).toBe(9)
    expect(new Set(ru).size).toBe(9)
  })
})
