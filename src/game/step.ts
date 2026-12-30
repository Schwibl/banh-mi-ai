import { finishPops } from './combat'
import { stepMotion } from './motion'
import { stepPanic } from './panic'
import { stepOppose, type EnemyCue } from './oppose'
import { replenish } from './replenish'
import { recount, type World } from './world'
import { liveInside } from './spawn'
import { minLive } from './kinds'
import { spaceL4 } from './l4-space'

export function stepWorld(w: World, dt: number, cues: EnemyCue[]): void {
  stepMotion(w, dt)
  stepPanic(w, dt)
  finishPops(w, dt)
  stepOppose(w, dt, cues)
  if (w.level <= 1 || liveInside(w) < minLive(w.level, w.mobile)) replenish(w, true)
  else if (Math.floor(w.time * 4) !== Math.floor((w.time - dt) * 4)) replenish(w, false)
  spaceL4(w)
  recount(w)
}
