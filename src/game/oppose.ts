import { isEnemy, ST_LIVE, ST_HIT } from './kinds'
import { MAP1_STAND_X } from './map1'
import type { World } from './world'

export type EnemyCue = { x: number; y: number; word: number }

let cueWait = 0

export function stepOppose(w: World, dt: number, cues: EnemyCue[]): void {
  cues.length = 0
  cueWait -= dt
  let shown = 0
  for (let i = 0; i < w.count; i++) {
    if (!isEnemy(w.kind[i])) continue
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
    w.cool[i] -= dt
    if (w.cool[i] > 0) continue
    w.cool[i] = 2.4 + (i % 5) * 0.2
    if (cueWait > 0 || shown >= 1) continue
    shown++
    cueWait = 0.55
    cues.push({ x: w.x[i], y: w.y[i], word: i % 3 })
    if (!w.reduced && w.kind[i] !== 36) {
      const mid = w.mapId === 1 ? MAP1_STAND_X : 720
      w.x[i] += (w.homeX[i] < mid ? 6 : -6) * dt * 8
    }
  }
}

export function enemyNeverHurts(): boolean {
  return true
}
