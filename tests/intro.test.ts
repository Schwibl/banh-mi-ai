import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { t } from '../src/i18n'

const DASH = /[\u002D\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/
const LONG_DASH = /[\u2013\u2014]/

describe('intro onboarding hints', () => {
  it('teaches clicking ingredients and buying upgrades in EN and RU', () => {
    expect(t('en', 'introHintClick')).toBe('Click ingredients to make Banh Mi.')
    expect(t('en', 'introHintUpgrade')).toBe('Buy upgrades to work faster.')
    expect(t('ru', 'introHintClick')).toBe('Кликай по ингредиентам, чтобы делать Бан Ми.')
    expect(t('ru', 'introHintUpgrade')).toBe('Покупай улучшения, чтобы ускоряться.')
    expect(LONG_DASH.test(t('en', 'introHintClick') + t('en', 'introHintUpgrade'))).toBe(false)
    expect(DASH.test(t('ru', 'introHintClick') + t('ru', 'introHintUpgrade'))).toBe(false)
  })

  it('keeps the play screen free of the permanent caption bar', () => {
    const play = readFileSync(join(process.cwd(), 'src/ui/play.ts'), 'utf8')
    const notify = readFileSync(join(process.cwd(), 'src/ui/notify.ts'), 'utf8')
    expect(play.includes('captionStrip')).toBe(false)
    expect(play.includes('caption-strip')).toBe(false)
    expect(play.includes('noteStack')).toBe(true)
    expect(play.includes('monoNote')).toBe(true)
    expect(notify.includes('captionText')).toBe(false)
    expect(notify.includes('4300')).toBe(true)
    expect(notify.includes('4000')).toBe(true)
    expect(notify.includes('5500')).toBe(true)
  })
})
