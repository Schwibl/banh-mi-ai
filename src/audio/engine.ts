const VOICES = 8

type Voice = {
  gain: GainNode
  osc: OscillatorNode | null
  until: number
}

let ctx: AudioContext | null = null
let master: GainNode | null = null
let musicGain: GainNode | null = null
let unlocked = false
let started = 0
const voices: Voice[] = []

export function audioUnlocked(): boolean {
  return unlocked
}

export function audioStarted(): number {
  return started
}

export function resetAudioGate(): void {
  unlocked = false
  started = 0
}

function makeCtx(): AudioContext | null {
  const Ctor = typeof AudioContext !== 'undefined'
    ? AudioContext
    : (typeof window !== 'undefined' ? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext : undefined)
  if (!Ctor) return null
  return new Ctor()
}

function markReady(): boolean {
  if (!ctx) {
    unlocked = true
    return true
  }
  if (ctx.state === 'running') {
    unlocked = true
    return true
  }
  if (ctx.state === 'suspended') {
    void ctx.resume().then(() => {
      if (ctx && ctx.state === 'running') unlocked = true
    })
  }
  return unlocked
}

export function unlockAudio(): boolean {
  if (unlocked && (!ctx || ctx.state === 'running')) return true
  if (ctx) return markReady()
  try {
    ctx = makeCtx()
  } catch {
    ctx = null
    return false
  }
  if (!ctx) return markReady()
  master = ctx.createGain()
  master.gain.value = 0.22
  master.connect(ctx.destination)
  musicGain = ctx.createGain()
  musicGain.gain.value = 0.07
  musicGain.connect(ctx.destination)
  for (let i = 0; i < VOICES; i++) {
    const gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(master)
    voices.push({ gain, osc: null, until: 0 })
  }
  return markReady()
}

export function audioContext(): AudioContext | null {
  return unlocked ? ctx : null
}

export function sfxBus(): GainNode | null {
  return unlocked ? master : null
}

export function musicBus(): GainNode | null {
  return unlocked ? musicGain : null
}

function steal(now: number): Voice | null {
  let free: Voice | null = null
  let oldest = voices[0] ?? null
  for (let i = 0; i < voices.length; i++) {
    const v = voices[i]
    if (v.until <= now) {
      free = v
      break
    }
    if (oldest && v.until < oldest.until) oldest = v
  }
  return free ?? oldest
}

export function playTone(
  freq: number,
  dur: number,
  type: OscillatorType,
  vol: number,
  slide = 0
): boolean {
  if (!unlocked || !ctx || !master) return false
  const now = ctx.currentTime
  const voice = steal(now)
  if (!voice) return false
  if (voice.osc) {
    try { voice.osc.stop() } catch { }
    try { voice.osc.disconnect() } catch { }
    voice.osc = null
  }
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + dur)
  voice.gain.gain.cancelScheduledValues(now)
  voice.gain.gain.setValueAtTime(0.0001, now)
  voice.gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + 0.012)
  voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  osc.connect(voice.gain)
  osc.start(now)
  osc.stop(now + dur + 0.02)
  voice.osc = osc
  voice.until = now + dur
  started++
  osc.onended = () => {
    if (voice.osc === osc) voice.osc = null
    try { osc.disconnect() } catch { }
  }
  return true
}

export function voiceCap(): number {
  return VOICES
}
