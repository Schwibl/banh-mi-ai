import { describe, expect, it } from 'vitest'
import { audioStarted, audioUnlocked, playTone, resetAudioGate, unlockAudio } from '../src/audio/engine'
import { playCrunch, playChime, playWhoosh, playSparkle, playBoop } from '../src/audio/sfx'
import { musicRunning, startMusic } from '../src/audio/music'
import { loadSoundPrefs, SOUND_KEY } from '../src/audio/prefs'

describe('audio gesture gate', () => {
  it('plays no audio before the first user gesture', () => {
    resetAudioGate()
    expect(audioUnlocked()).toBe(false)
    expect(playTone(440, 0.05, 'sine', 0.1)).toBe(false)
    expect(playCrunch()).toBe(false)
    expect(playChime()).toBe(false)
    expect(playWhoosh()).toBe(false)
    expect(playSparkle()).toBe(false)
    expect(playBoop()).toBe(false)
    startMusic()
    expect(musicRunning()).toBe(false)
    expect(audioStarted()).toBe(0)
  })

  it('allows the unlock flag after a gesture without requiring files', () => {
    resetAudioGate()
    expect(unlockAudio()).toBe(true)
    expect(audioUnlocked()).toBe(true)
  })

  it('loads sound prefs when storage throws', () => {
    const prior = globalThis.localStorage
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem() { throw new Error('blocked') },
        setItem() { throw new Error('blocked') }
      }
    })
    expect(loadSoundPrefs()).toEqual({ sound: true, music: true })
    expect(SOUND_KEY).toBe('bmSnd')
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: prior })
  })
})
