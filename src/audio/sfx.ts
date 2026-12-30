import { audioUnlocked, playTone } from './engine'
import { soundPrefs } from './prefs'

export function playCrunch(): boolean {
  if (!audioUnlocked() || !soundPrefs().sound) return false
  const pitch = 420 + Math.random() * 90
  return playTone(pitch, 0.07, 'triangle', 0.18, -80)
}

export function playChime(): boolean {
  if (!audioUnlocked() || !soundPrefs().sound) return false
  playTone(660, 0.12, 'sine', 0.12, 40)
  return playTone(990, 0.16, 'triangle', 0.08, 20)
}

export function playWhoosh(): boolean {
  if (!audioUnlocked() || !soundPrefs().sound) return false
  return playTone(180, 0.28, 'sawtooth', 0.06, 420)
}

export function playSparkle(): boolean {
  if (!audioUnlocked() || !soundPrefs().sound) return false
  playTone(1240, 0.1, 'sine', 0.1, 200)
  return playTone(1860, 0.14, 'triangle', 0.07, -80)
}

export function playBoop(): boolean {
  if (!audioUnlocked() || !soundPrefs().sound) return false
  return playTone(520, 0.09, 'sine', 0.14, 180)
}

export function playUnlock(): boolean {
  if (!audioUnlocked() || !soundPrefs().sound) return false
  return playTone(880, 0.11, 'triangle', 0.1, 120)
}
