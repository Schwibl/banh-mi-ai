import { describe, expect, it } from 'vitest'
import { EN_COPY, RU_COPY } from '../src/i18n'

const DASH = /[\u002D\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/
const LONG_DASH = /[\u2013\u2014]/

describe('copy rules', () => {
  it('keeps Russian copy free of dashes', () => {
    for (const [key, value] of Object.entries(RU_COPY)) {
      expect(DASH.test(value), key + ' ' + value).toBe(false)
    }
  })

  it('keeps English copy free of en and em dashes', () => {
    for (const [key, value] of Object.entries(EN_COPY)) {
      expect(LONG_DASH.test(value), key + ' ' + value).toBe(false)
    }
  })

  it('covers every English key in Russian', () => {
    expect(Object.keys(RU_COPY).sort()).toEqual(Object.keys(EN_COPY).sort())
  })
})
