import { isPerson, K_CAT, K_DOG } from './kinds'
import type { World } from './world'

export const MAX_FALLEN = 112

export function isFallenKind(kind: number): boolean {
  return isPerson(kind) || kind === K_CAT || kind === K_DOG
}

export function clearFallen(w: World): void {
  w.fallenN = 0
  w.fallenHead = 0
}

export function recordFallen(w: World, kind: number, x: number, y: number, face: number, seed: number): void {
  if (w.level < 2 || !isFallenKind(kind)) return
  const i = w.fallenHead
  w.fallenKind[i] = kind
  w.fallenX[i] = x
  w.fallenY[i] = y
  w.fallenFace[i] = face < 0 ? -1 : 1
  w.fallenSeed[i] = seed
  w.fallenHead = (w.fallenHead + 1) % MAX_FALLEN
  if (w.fallenN < MAX_FALLEN) w.fallenN++
}

export function fallenSlot(w: World, k: number): number {
  if (w.fallenN < MAX_FALLEN) return k
  return (w.fallenHead + k) % MAX_FALLEN
}
