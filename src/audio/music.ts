import { audioContext, audioUnlocked, musicBus } from './engine'
import { soundPrefs } from './prefs'

const SONGS = [
  [523, 659, 784, 659, 587, 698, 880, 698],
  [392, 494, 587, 494, 440, 523, 659, 523],
  [330, 392, 494, 587, 494, 392, 440, 523],
  [262, 330, 392, 494, 392, 330, 294, 349]
]

let mapId = 1
let step = 0
let timer = 0
let osc: OscillatorNode | null = null
let gain: GainNode | null = null
let running = false

function ensureNodes(): boolean {
  const ctx = audioContext()
  const bus = musicBus()
  if (!ctx || !bus) return false
  if (!gain) {
    gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(bus)
  }
  if (!osc) {
    osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.connect(gain)
    osc.start()
  }
  return true
}

function note(): void {
  if (!running || !audioUnlocked() || !soundPrefs().music) return
  const ctx = audioContext()
  if (!ctx || !ensureNodes() || !gain || !osc) return
  const song = SONGS[Math.max(0, Math.min(3, mapId - 1))]
  const freq = song[step % song.length]
  step++
  const now = ctx.currentTime
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.cancelScheduledValues(now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.9, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42)
}

function loop(): void {
  note()
  timer = window.setTimeout(loop, 480)
}

export function setMusicMap(id: number): void {
  mapId = id
}

export function startMusic(): void {
  if (running || !audioUnlocked()) return
  running = true
  loop()
}

export function stopMusic(): void {
  running = false
  if (timer) window.clearTimeout(timer)
  timer = 0
  if (gain && audioContext()) {
    const now = audioContext()!.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(0.0001, now)
  }
}

export function syncMusic(playing: boolean, id: number): void {
  setMusicMap(id)
  if (playing && soundPrefs().music && audioUnlocked()) startMusic()
  else if (running) stopMusic()
}

export function musicRunning(): boolean {
  return running
}
