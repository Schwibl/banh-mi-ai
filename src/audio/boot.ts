import { unlockAudio } from './engine'
import { loadSoundPrefs } from './prefs'

let hooked = false

export function armAudio(): void {
  loadSoundPrefs()
  if (hooked || typeof window === 'undefined') return
  hooked = true
  const go = () => {
    unlockAudio()
    window.removeEventListener('pointerdown', go)
    window.removeEventListener('keydown', go)
  }
  window.addEventListener('pointerdown', go)
  window.addEventListener('keydown', go)
}
