import { enAch } from './en-ach'
import { enLevels } from './en-levels'
import { enMono } from './en-mono'
import { enPrestige } from './en-prestige'
import { enRealize } from './en-realize'
import { enRecipes } from './en-recipes'
import { enShop } from './en-shop'
import { enStory } from './en-story'
import { enMech } from './en-mech'
import { enUi } from './en-ui'
import { ruAch } from './ru-ach'
import { ruLevels } from './ru-levels'
import { ruMono } from './ru-mono'
import { ruPrestige } from './ru-prestige'
import { ruRealize } from './ru-realize'
import { ruRecipes } from './ru-recipes'
import { ruShop } from './ru-shop'
import { ruStory } from './ru-story'
import { ruMech } from './ru-mech'
import { ruUi } from './ru-ui'

export type Lang = 'en' | 'ru'

const EN = { ...enUi, ...enLevels, ...enShop, ...enRecipes, ...enMono, ...enRealize, ...enPrestige, ...enAch, ...enStory, ...enMech }
const RU = { ...ruUi, ...ruLevels, ...ruShop, ...ruRecipes, ...ruMono, ...ruRealize, ...ruPrestige, ...ruAch, ...ruStory, ...ruMech }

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

export function ruPlural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export function pctWord(lang: Lang, n: number): string {
  if (lang !== 'ru') return t(lang, n === 1 ? 'achPctOne' : 'achPctMany')
  if (!Number.isInteger(n)) return t(lang, 'achPctFew')
  return ruPlural(n, t(lang, 'achPctOne'), t(lang, 'achPctFew'), t(lang, 'achPctMany'))
}

export function logLine(lang: Lang, level: number): string {
  return t(lang, 'log' + Math.max(1, Math.min(10, level)))
}

export function finaleLine(lang: Lang, slot: 1 | 2 | 3): string {
  return t(lang, 'fin' + slot)
}

export const EN_COPY = EN
export const RU_COPY = RU
