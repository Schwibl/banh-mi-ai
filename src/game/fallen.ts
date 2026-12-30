import { isPerson, K_CAT, K_DOG, ST_DEAD } from './kinds'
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

export function bodyGap(w: World, x: number, y: number): number {
  let best = 1e12
  for (let k = 0; k < w.fallenN; k++) {
    const slot = fallenSlot(w, k)
    const dx = w.fallenX[slot] - x
    const dy = w.fallenY[slot] - y
    best = Math.min(best, dx * dx + dy * dy)
  }
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_DEAD) continue
    const dx = w.x[i] - x
    const dy = w.y[i] - y
    best = Math.min(best, dx * dx + dy * dy)
  }
  return best
}

export function bodySpan(w: World): number {
  return w.mapId === 1 ? 40 : w.mapId === 2 ? 25 : 24
}

export function nearBody(w: World, x: number, y: number): boolean {
  const gap = bodySpan(w)
  return bodyGap(w, x, y) < gap * gap
}

export function remainCap(level: number): number {
  return 10 + level * 6
}

export function fallenSlot(w: World, k: number): number {
  if (w.fallenN < MAX_FALLEN) return k
  return (w.fallenHead + k) % MAX_FALLEN
}

export function dropOldestFallen(w: World): void {
  if (w.fallenN <= 0) return
  if (w.fallenN < MAX_FALLEN) {
    for (let k = 1; k < w.fallenN; k++) {
      w.fallenKind[k - 1] = w.fallenKind[k]
      w.fallenFace[k - 1] = w.fallenFace[k]
      w.fallenSeed[k - 1] = w.fallenSeed[k]
      w.fallenX[k - 1] = w.fallenX[k]
      w.fallenY[k - 1] = w.fallenY[k]
    }
    w.fallenHead = Math.max(0, w.fallenHead - 1)
  } else {
    w.fallenHead = (w.fallenHead + 1) % MAX_FALLEN
    w.fallenN--
    packFallen(w)
    return
  }
  w.fallenN--
}

function packFallen(w: World): void {
  const n = w.fallenN
  const kind = new Array<number>(n)
  const face = new Array<number>(n)
  const seed = new Array<number>(n)
  const x = new Array<number>(n)
  const y = new Array<number>(n)
  for (let k = 0; k < n; k++) {
    const slot = (w.fallenHead + k) % MAX_FALLEN
    kind[k] = w.fallenKind[slot]
    face[k] = w.fallenFace[slot]
    seed[k] = w.fallenSeed[slot]
    x[k] = w.fallenX[slot]
    y[k] = w.fallenY[slot]
  }
  for (let k = 0; k < n; k++) {
    w.fallenKind[k] = kind[k]
    w.fallenFace[k] = face[k]
    w.fallenSeed[k] = seed[k]
    w.fallenX[k] = x[k]
    w.fallenY[k] = y[k]
  }
  w.fallenHead = n
}
