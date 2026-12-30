import { enLevels } from './en-levels'
import { enMono } from './en-mono'
import { enPrestige } from './en-prestige'
import { enRealize } from './en-realize'
import { enRecipes } from './en-recipes'
import { enShop } from './en-shop'
import { enMech } from './en-mech'
import { enUi } from './en-ui'
import { ruLevels } from './ru-levels'
import { ruMono } from './ru-mono'
import { ruPrestige } from './ru-prestige'
import { ruRealize } from './ru-realize'
import { ruRecipes } from './ru-recipes'
import { ruShop } from './ru-shop'
import { ruMech } from './ru-mech'
import { ruUi } from './ru-ui'

export type Lang = 'en' | 'ru'

const EN = { ...enUi, ...enLevels, ...enShop, ...enRecipes, ...enMono, ...enRealize, ...enPrestige, ...enMech }
const RU = { ...ruUi, ...ruLevels, ...ruShop, ...ruRecipes, ...ruMono, ...ruRealize, ...ruPrestige, ...ruMech }

export type CopyKey = keyof typeof EN

export function dict(lang: Lang): typeof EN {
  return lang === 'ru' ? RU : EN
}

export function t(lang: Lang, key: string): string {
  const table = dict(lang) as Record<string, string>
  return table[key] ?? key
}

export function pops(lang: Lang): string[] {
  const d = dict(lang)
  return [d.popDead, d.popBan, d.popHappy, d.popLunch, d.popWorry, d.popFill, d.popHome, d.popTuck, d.popTaste, d.popThanks, d.popPlanet, d.popStar]
}

export function monoLine(lang: Lang, level: number, slot: 0 | 1 | 2): string {
  const suffix = slot === 0 ? 'a' : slot === 1 ? 'b' : 'c'
  return t(lang, 'm' + level + suffix)
}

export function levelTitle(lang: Lang, key: string): string {
  return t(lang, key)
}

export function hintFor(lang: Lang, key: string): string {
  const cap = key.charAt(0).toUpperCase() + key.slice(1)
  return t(lang, 'hint' + cap)
}

export function levelLabel(lang: Lang, level: number): string {
  return t(lang, 'levelOf').split('{n}').join(String(level))
}

export const EN_COPY = EN
export const RU_COPY = RU
