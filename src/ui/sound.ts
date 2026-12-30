import { t, type Lang } from '../i18n'
import { soundPrefs } from '../audio/prefs'

const SPEAKER_ON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a3.5 3.5 0 0 0-1.8-3.1v6.2A3.5 3.5 0 0 0 16.5 12zm-1.8-7.2v2.1A6 6 0 0 1 18.8 12a6 6 0 0 1-4.1 5.1v2.1A8 8 0 0 0 20.8 12a8 8 0 0 0-6.1-7.2z"/></svg>'
const SPEAKER_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.7 1.3 1.4 1.4L16.8 13l1.3 1.3-1.4 1.4L15.4 14.4 14.1 15.7 12.7 14.3 14 13l-1.3-1.3 1.4-1.4L15.4 11.6z"/></svg>'
const NOTE_ON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M9 4v11.1A3.5 3.5 0 1 0 11 18V8h6V4H9z"/></svg>'
const NOTE_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M9 4v11.1A3.5 3.5 0 1 0 11 18V8h6V4H9z"/><path fill="currentColor" d="M4.2 5.6 18.4 19.8l1.4-1.4L5.6 4.2z"/></svg>'

export function syncSoundButtons(lang: Lang): void {
  const prefs = soundPrefs()
  paint('soundBtn', prefs.sound, lang, prefs.sound ? SPEAKER_ON : SPEAKER_OFF, prefs.sound ? 'soundOn' : 'soundOff')
  paint('musicBtn', prefs.music, lang, prefs.music ? NOTE_ON : NOTE_OFF, prefs.music ? 'musicOn' : 'musicOff')
}

function paint(id: string, on: boolean, lang: Lang, icon: string, labelKey: string): void {
  const btn = document.getElementById(id)
  if (!btn) return
  btn.setAttribute('aria-pressed', String(on))
  btn.setAttribute('aria-label', t(lang, labelKey))
  btn.innerHTML = icon
}
