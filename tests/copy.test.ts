import { describe, expect, it } from 'vitest'
import { EN_COPY, RU_COPY } from '../src/i18n'
import { enAch } from '../src/i18n/en-ach'
import { enLevels } from '../src/i18n/en-levels'
import { enMono } from '../src/i18n/en-mono'
import { enPrestige } from '../src/i18n/en-prestige'
import { enRealize } from '../src/i18n/en-realize'
import { enRecipes } from '../src/i18n/en-recipes'
import { enShop } from '../src/i18n/en-shop'
import { enStory } from '../src/i18n/en-story'
import { enMech } from '../src/i18n/en-mech'
import { enUi } from '../src/i18n/en-ui'
import { ruAch } from '../src/i18n/ru-ach'
import { ruLevels } from '../src/i18n/ru-levels'
import { ruMono } from '../src/i18n/ru-mono'
import { ruPrestige } from '../src/i18n/ru-prestige'
import { ruRealize } from '../src/i18n/ru-realize'
import { ruRecipes } from '../src/i18n/ru-recipes'
import { ruShop } from '../src/i18n/ru-shop'
import { ruStory } from '../src/i18n/ru-story'
import { ruMech } from '../src/i18n/ru-mech'
import { ruUi } from '../src/i18n/ru-ui'
import { RECIPES } from '../src/game/recipes'

const DASH = /[\u002D\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/
const LONG_DASH = /[\u2013\u2014]/

function overlap(a: object, b: object): string[] {
  const right = b as Record<string, string>
  return Object.keys(a).filter((key) => key in right)
}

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

  it('keeps i18n keys unique across copy tables', () => {
    const en = [enUi, enLevels, enShop, enRecipes, enMono, enRealize, enPrestige, enAch, enStory, enMech]
    const ru = [ruUi, ruLevels, ruShop, ruRecipes, ruMono, ruRealize, ruPrestige, ruAch, ruStory, ruMech]
    for (const tables of [en, ru]) {
      for (let i = 0; i < tables.length; i++) {
        for (let j = i + 1; j < tables.length; j++) {
          expect(overlap(tables[i], tables[j]), i + ' ' + j).toEqual([])
        }
      }
    }
    expect(enRecipes.rec2).toBe('Cilantro handshake')
    expect(EN_COPY.r2.startsWith('Oh!')).toBe(true)
    expect(RECIPES[1].id).toBe('rec2')
  })
})
