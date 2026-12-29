import { t, type Lang } from '../i18n'
import { soundPrefs } from '../audio/prefs'

export function syncSoundButtons(lang: Lang): void {
  const prefs = soundPrefs()
  const short = typeof window !== 'undefined' && window.innerWidth < 1000
  paint('soundBtn', prefs.sound, lang, short ? (prefs.sound ? 'soundShortOn' : 'soundShortOff') : (prefs.sound ? 'soundOn' : 'soundOff'), prefs.sound ? 'soundOn' : 'soundOff')
  paint('musicBtn', prefs.music, lang, short ? (prefs.music ? 'musicShortOn' : 'musicShortOff') : (prefs.music ? 'musicOn' : 'musicOff'), prefs.music ? 'musicOn' : 'musicOff')
}

function paint(id: string, on: boolean, lang: Lang, textKey: string, labelKey: string): void {
  const btn = document.getElementById(id)
  if (!btn) return
  btn.setAttribute('aria-pressed', String(on))
  btn.setAttribute('aria-label', t(lang, labelKey))
  btn.textContent = t(lang, textKey)
}
