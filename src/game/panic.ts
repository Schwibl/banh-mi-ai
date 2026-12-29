import { isCivilian, isVehicle, ST_LIVE, ST_HIT } from './kinds'
import { clampLand, onWater } from './land'
import type { World } from './world'

export function alertPanic(w: World, x: number, y: number): void {
  const r = w.mobile ? 100 : 140
  const r2 = r * r
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) continue
    const dx = w.x[i] - x
    const dy = w.y[i] - y
    if (dx * dx + dy * dy > r2) continue
    if (isCivilian(w.kind[i])) w.panic[i] = 2.2
    else if (isVehicle(w.kind[i])) w.cool[i] = 0.4
  }
}

export function stepPanic(w: World, dt: number): void {
  for (let i = 0; i < w.count; i++) {
    if (w.panic[i] <= 0) continue
    w.panic[i] -= dt
    if (w.state[i] !== ST_LIVE && w.state[i] !== ST_HIT) {
      w.panic[i] = 0
      continue
    }
    if (w.reduced) continue
    const hx = w.x[i] - w.homeX[i]
    const hy = w.y[i] - w.homeY[i]
    const len = Math.hypot(hx, hy) || 1
    if (hx !== 0) w.face[i] = hx < 0 ? -1 : 1
    const spd = 48
    const nx = w.x[i] + (hx / len) * spd * dt + Math.sin(w.time * 18 + i) * 8 * dt
    const ny = w.y[i] + (hy / len) * spd * dt * 0.35
    if (onWater(w.mapId, w.kind[i], nx, ny)) {
      const p = clampLand(w.mapId, w.kind[i], w.x[i], w.y[i])
      w.x[i] = p.x
      w.y[i] = p.y
    } else {
      w.x[i] = nx
      w.y[i] = ny
    }
  }
}
