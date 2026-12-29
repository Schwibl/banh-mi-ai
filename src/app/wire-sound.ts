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
    syncMusic(model.screen === 'play', mapOf(model.save.run.level))
    syncChrome(model)
  })
}

export function syncAudioChrome(model: AppModel): void {
  syncSoundButtons(model.save.lang)
  syncMusic(model.screen === 'play' && !model.ending, mapOf(model.save.run.level))
}
