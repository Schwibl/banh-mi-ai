import { camScale } from './camera'
import { tryAdvance } from './progression'
import type { SaveState } from './state'
import type { World } from './world'

export const MECH_MAX = 10
export const K_SCOOT = 1
export const K_WHISTLE = 2
export const K_FACTORY = 3
export const K_DIPLO = 4
export const K_ROCKET = 5
export const K_COUNCIL = 6

export const SUN_X = 190
export const SUN_Y = 480
export const EARTH_X = 820
export const EARTH_Y = 440

export type MapMech = {
  level: number
  n: number
  kind: Uint8Array
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  face: Int8Array
  cool: Float32Array
  life: Float32Array
  dyson: number
  cue: number
  cueX: number
  cueY: number
  idleCue: number
}

export function createMapMech(): MapMech {
  return {
    level: 0,
    n: 0,
    kind: new Uint8Array(MECH_MAX),
    x: new Float32Array(MECH_MAX),
    y: new Float32Array(MECH_MAX),
    vx: new Float32Array(MECH_MAX),
    vy: new Float32Array(MECH_MAX),
    face: new Int8Array(MECH_MAX),
    cool: new Float32Array(MECH_MAX),
    life: new Float32Array(MECH_MAX),
    dyson: 0,
    cue: 0,
    cueX: 0,
    cueY: 0,
    idleCue: 0
  }
}

export function mechBonus(clickPower: number): number {
  const raw = Math.floor(Math.max(1, clickPower) * 0.2)
  if (raw < 1) return 1
  if (raw > 8) return 8
  return raw
}

export function grantMapBonus(save: SaveState, bonus: number, now: number): 'stay' | 'next' | 'win' {
  save.run.total += bonus
  save.run.levelEarned += bonus
  save.meta.lifetime += bonus
  return tryAdvance(save.run, now)
}

export function mechFutile(kind: number): boolean {
  return kind === K_WHISTLE || kind === K_DIPLO || kind === K_ROCKET
}

export function mechReady(m: MapMech, i: number): boolean {
  const kind = m.kind[i]
  if (kind === K_SCOOT || kind === K_FACTORY) return m.cool[i] <= 0
  if (kind === K_COUNCIL) return m.life[i] <= 0
  return true
}

export function hitMapMech(m: MapMech, w: World, sx: number, sy: number, cssW: number, cssH: number, readyOnly = false, group = 0): number {
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  let best = -1
  let bestD = 1e12
  for (let i = 0; i < m.n; i++) {
    if (readyOnly && !mechReady(m, i)) continue
    const futile = mechFutile(m.kind[i])
    if (group === 1 && futile) continue
    if (group === 2 && !futile) continue
    const px = ox + (m.x[i] - w.camX) * s
    const py = oy + (m.y[i] - w.camY) * s
    const half = futile ? Math.max(22, 26 * s, w.mapId === 2 ? 30 : 0) : Math.max(22, 26 * s, w.mapId === 2 ? 30 : 0, cssW <= 599 ? 34 : 0)
    const dx = sx - px
    const dy = sy - py
    const d = dx * dx + dy * dy
    if (d > half * half) continue
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  return best
}

export function clickMapMech(m: MapMech, index: number): number {
  if (index < 0 || index >= m.n) return 0
  const kind = m.kind[index]
  m.cueX = m.x[index]
  m.cueY = m.y[index]
  if (kind === K_WHISTLE || kind === K_ROCKET) {
    m.cue = 1
    return 0
  }
  if (kind === K_DIPLO) {
    m.cue = 2
    return 0
  }
  if (kind === K_COUNCIL) {
    if (m.life[index] > 0) return 0
    m.life[index] = 0.9
    m.cue = 3
    return 1
  }
  if (kind === K_SCOOT) {
    m.cue = 4
    if (m.cool[index] > 0) return 0
    m.cool[index] = 1.2
    return 1
  }
  if (kind === K_FACTORY) {
    m.cue = 5
    if (m.cool[index] > 0) return 0
    m.cool[index] = 2.4
    return 1
  }
  return 0
}

export function addMech(m: MapMech, kind: number, x: number, y: number, vx: number, face: number): void {
  if (m.n >= MECH_MAX) return
  const i = m.n++
  m.kind[i] = kind
  m.x[i] = x
  m.y[i] = y
  m.vx[i] = vx
  m.vy[i] = 0
  m.face[i] = face
  m.cool[i] = 0.6 + i * 0.35
  m.life[i] = 0
}
