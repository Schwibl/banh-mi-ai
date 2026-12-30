export const SOUND_KEY = 'bmSnd'

export type SoundPrefs = {
  sound: boolean
  music: boolean
}

let prefs: SoundPrefs = { sound: true, music: true }

function store(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

export function soundPrefs(): SoundPrefs {
  return prefs
}

export function loadSoundPrefs(): SoundPrefs {
  let raw = ''
  try { raw = store()?.getItem(SOUND_KEY) ?? '' } catch { raw = '' }
  if (raw === '0,0') prefs = { sound: false, music: false }
  else if (raw === '0,1') prefs = { sound: false, music: true }
  else if (raw === '1,0') prefs = { sound: true, music: false }
  else prefs = { sound: true, music: true }
  return prefs
}

export function saveSoundPrefs(): void {
  const raw = (prefs.sound ? '1' : '0') + ',' + (prefs.music ? '1' : '0')
  try { store()?.setItem(SOUND_KEY, raw) } catch { }
}

export function setSoundOn(on: boolean): void {
  prefs.sound = on
  saveSoundPrefs()
}

export function setMusicOn(on: boolean): void {
  prefs.music = on
  saveSoundPrefs()
}

export function toggleSound(): boolean {
  prefs.sound = !prefs.sound
  saveSoundPrefs()
  return prefs.sound
}

export function toggleMusic(): boolean {
  prefs.music = !prefs.music
  saveSoundPrefs()
  return prefs.music
}
