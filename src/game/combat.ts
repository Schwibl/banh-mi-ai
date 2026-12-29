import { isCivilian, isEnemy, pointsOf, ST_DEAD, ST_GONE, ST_HIT, ST_LIVE, ST_POP } from './kinds'
import { markDead, recount, type World } from './world'
import { alertPanic } from './panic'
import { isFallenKind, recordFallen } from './fallen'
import { pointScale } from './view'

export type HitResult = {
  hit: boolean
  baked: boolean
  points: number
  kind: number
  x: number
  y: number
  enemy: boolean
}

const MISS: HitResult = { hit: false, baked: false, points: 0, kind: 0, x: 0, y: 0, enemy: false }

function hitPoints(w: World, kind: number, mul: number): number {
  return pointsOf(kind) * mul * pointScale(w.viewW, w.viewH)
}

export function damageAt(w: World, index: number, power: number): HitResult {
  if (index < 0 || index >= w.count) return MISS
  const st = w.state[index]
  const kind = w.kind[index]
  if (st === ST_POP) {
    return { hit: true, baked: false, points: hitPoints(w, kind, 1), kind, x: w.x[index], y: w.y[index], enemy: isEnemy(kind) }
  }
  if (st !== ST_LIVE && st !== ST_HIT) return MISS
  const loss = Math.max(1, power > 8 && w.maxHp[index] >= 3 ? 2 : 1)
  w.hp[index] = Math.max(0, w.hp[index] - loss)
  w.hitT[index] = 0
  w.state[index] = ST_HIT
  alertPanic(w, w.x[index], w.y[index])
  if (w.hp[index] > 0) {
    recount(w)
    return { hit: true, baked: false, points: hitPoints(w, kind, 1), kind, x: w.x[index], y: w.y[index], enemy: isEnemy(kind) }
  }
  w.state[index] = ST_POP
  w.hitT[index] = 0
  markDead(w, index)
  recordFallen(w, kind, w.x[index], w.y[index], w.face[index], w.id[index])
  w.baked++
  recount(w)
  return { hit: true, baked: true, points: hitPoints(w, kind, isEnemy(kind) ? 2 : 1), kind, x: w.x[index], y: w.y[index], enemy: isEnemy(kind) }
}

export function finishPops(w: World, dt: number): void {
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] === ST_HIT) {
      w.hitT[i] += dt
      if (w.hitT[i] > 0.16) w.state[i] = ST_LIVE
    } else if (w.state[i] === ST_POP) {
      w.hitT[i] += dt
      if (w.hitT[i] >= 0.45) w.state[i] = w.level >= 2 && isFallenKind(w.kind[i]) ? ST_GONE : ST_DEAD
    }
  }
}

export function chaosHit(w: World, cx: number, cy: number, radius: number, power: number): HitResult[] {
  const out: HitResult[] = []
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
    const dx = w.x[i] - cx
    const dy = w.y[i] - cy
    if (dx * dx + dy * dy > radius * radius) continue
    out.push(damageAt(w, i, power))
  }
  alertPanic(w, cx, cy)
  return out
}

export function enemyHarmless(): number {
  return 0
}

export function civilianNear(w: World, x: number, y: number): boolean {
  for (let i = 0; i < w.count; i++) {
    if (!isCivilian(w.kind[i])) continue
    const dx = w.x[i] - x
    const dy = w.y[i] - y
    if (dx * dx + dy * dy < 140 * 140) return true
  }
  return false
}
