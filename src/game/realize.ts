import { t, type Lang } from '../i18n'

export function realizeKey(level: number): string {
  if (level < 2 || level > 10) return ''
  return 'r' + level
}

export function realizeNote(lang: Lang, level: number): string {
  const key = realizeKey(level)
  return key ? t(lang, key) : ''
}
