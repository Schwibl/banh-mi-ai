import { describe, expect, it } from 'vitest'
import { capText, countText, genitiveText } from '../src/ui/offline'

const NS = [1, 2, 5, 11, 21, 22, 25, 111]

describe('duration plurals', () => {
  it('uses English singular only for 1', () => {
    expect(countText('en', 1, false)).toBe('1 minute')
    expect(countText('en', 1, true)).toBe('1 hour')
    for (const n of NS) {
      if (n === 1) continue
      expect(countText('en', n, false)).toBe(n + ' minutes')
      expect(countText('en', n, true)).toBe(n + ' hours')
    }
  })

  it('uses Russian one few and many forms', () => {
    expect(countText('ru', 1, false)).toBe('1 минуту')
    expect(countText('ru', 2, false)).toBe('2 минуты')
    expect(countText('ru', 5, false)).toBe('5 минут')
    expect(countText('ru', 11, false)).toBe('11 минут')
    expect(countText('ru', 21, false)).toBe('21 минуту')
    expect(countText('ru', 22, false)).toBe('22 минуты')
    expect(countText('ru', 25, false)).toBe('25 минут')
    expect(countText('ru', 111, false)).toBe('111 минут')
    expect(countText('ru', 1, true)).toBe('1 час')
    expect(countText('ru', 2, true)).toBe('2 часа')
    expect(countText('ru', 5, true)).toBe('5 часов')
    expect(countText('ru', 11, true)).toBe('11 часов')
    expect(countText('ru', 21, true)).toBe('21 час')
    expect(countText('ru', 22, true)).toBe('22 часа')
    expect(countText('ru', 25, true)).toBe('25 часов')
    expect(countText('ru', 111, true)).toBe('111 часов')
  })

  it('uses Russian genitive forms after posle', () => {
    expect(genitiveText('ru', 1, true)).toBe('1 часа')
    expect(genitiveText('ru', 2, true)).toBe('2 часов')
    expect(genitiveText('ru', 5, true)).toBe('5 часов')
    expect(genitiveText('ru', 8, true)).toBe('8 часов')
    expect(genitiveText('ru', 21, true)).toBe('21 часа')
    expect(genitiveText('ru', 22, true)).toBe('22 часов')
    expect(capText('ru', 2 * 3600000)).toBe('2 часов')
    expect(capText('en', 2 * 3600000)).toBe('2 hours')
    expect(capText('ru', 4.8 * 3600000)).toBe('4,8 часа')
    expect(capText('en', 4.8 * 3600000)).toBe('4.8 hours')
  })
})
