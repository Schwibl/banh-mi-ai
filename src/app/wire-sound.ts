import { armAudio } from '../audio/boot'
import { syncMusic } from '../audio/music'
import { toggleMusic, toggleSound } from '../audio/prefs'
import { mapOf } from '../game/maps'
import { syncSoundButtons } from '../ui/sound'
import { syncChrome } from './flow'
import type { AppModel } from './model'

export function wireSound(model: AppModel): void {
  armAudio()
  document.getElementById('soundBtn')?.addEventListener('click', () => {
    toggleSound()
    syncChrome(model)
  })
  document.getElementById('musicBtn')?.addEventListener('click', () => {
    toggleMusic()
    syncChrome(model)
  })
  document.addEventListener('visibilitychange', () => syncAudioChrome(model))
}

export function syncAudioChrome(model: AppModel): void {
  syncSoundButtons(model.save.lang)
  const hidden = typeof document !== 'undefined' && document.hidden
  syncMusic(model.screen === 'play' && !model.ending && !hidden, mapOf(model.save.run.level))
}
