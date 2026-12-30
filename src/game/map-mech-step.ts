import { quotaOf } from './levels'
import { MAP1_LANE_LEFT, MAP1_LANE_RIGHT } from './map1'
import { DISTRICT_BOT, DISTRICT_LEFT, DISTRICT_RIGHT, DISTRICT_TOP } from './lanes'
import { EARTH_X, EARTH_Y, K_COUNCIL, K_DIPLO, K_FACTORY, K_ROCKET, K_SCOOT, K_WHISTLE, SUN_X, SUN_Y, type MapMech } from './map-mech'
import { syncMapMech } from './map-mech-seed'
import type { World } from './world'

export function stepMapMech(m: MapMech, w: World, autoBps: number, earned: number, dt: number): void {
  syncMapMech(m, w.level, autoBps)
  m.cue = 0
  m.idleCue = Math.max(0, m.idleCue - dt)
  if (w.level === 8) m.dyson = Math.min(1, earned / Math.max(1, quotaOf(8)))
  else m.dyson = 0
  const tx = w.level >= 8 ? SUN_X : EARTH_X
  const ty = w.level >= 8 ? SUN_Y : EARTH_Y
  for (let i = 0; i < m.n; i++) {
    const kind = m.kind[i]
    if (kind === K_SCOOT) stepScoot(m, i, w.level, dt)
    else if (kind === K_WHISTLE || kind === K_DIPLO) stepCue(m, i, dt, kind === K_WHISTLE ? 1 : 2)
    else if (kind === K_ROCKET) stepRocket(m, i, dt, tx, ty)
    else if (kind === K_COUNCIL) stepCouncil(m, i, dt, w.level)
    else if (kind === K_FACTORY) m.cool[i] = Math.max(0, m.cool[i] - dt)
  }
}

function stepScoot(m: MapMech, i: number, level: number, dt: number): void {
  m.x[i] += m.vx[i] * dt
  const district = level >= 4 && (Math.abs(m.y[i] - DISTRICT_TOP) < 8 || Math.abs(m.y[i] - DISTRICT_BOT) < 8)
  const left = district ? DISTRICT_LEFT : MAP1_LANE_LEFT
  const right = district ? DISTRICT_RIGHT : MAP1_LANE_RIGHT
  if (m.x[i] < left) m.x[i] = right
  if (m.x[i] > right) m.x[i] = left
  m.cool[i] = Math.max(0, m.cool[i] - dt)
}

function stepCue(m: MapMech, i: number, dt: number, cue: number): void {
  m.cool[i] -= dt
  if (m.cool[i] > 0 || m.cue !== 0) return
  if (m.idleCue > 0) {
    m.cool[i] = 0.3
    return
  }
  m.cool[i] = 2.6 + (i % 3) * 0.3
  m.idleCue = 3.5
  m.cue = cue
  m.cueX = m.x[i]
  m.cueY = m.y[i]
}

function stepRocket(m: MapMech, i: number, dt: number, tx: number, ty: number): void {
  m.cool[i] -= dt
  const dx = tx - m.x[i]
  const dy = ty - m.y[i]
  const dist = Math.hypot(dx, dy) || 1
  if (m.life[i] > 0) {
    m.life[i] -= dt
    m.x[i] -= (dx / dist) * 90 * dt
    m.y[i] -= (dy / dist) * 90 * dt
    return
  }
  if (m.cool[i] <= 0) {
    m.x[i] += (dx / dist) * 70 * dt
    m.y[i] += (dy / dist) * 70 * dt
    if (dist < 118) {
      m.life[i] = 0.7
      m.cool[i] = 3.2
      if (m.cue === 0 && m.idleCue <= 0) {
        m.idleCue = 3.5
        m.cue = 1
        m.cueX = m.x[i]
        m.cueY = m.y[i]
      }
    }
    return
  }
  m.x[i] += Math.cos(m.cool[i] + i) * 12 * dt
  m.y[i] += Math.sin(m.cool[i] * 0.8 + i) * 10 * dt
}

function stepCouncil(m: MapMech, i: number, dt: number, level: number): void {
  if (m.life[i] > 0) {
    m.life[i] -= dt
    if (m.life[i] <= 0) {
      m.life[i] = 0
      if (level >= 10) {
        m.x[i] = 180 + ((i * 220) % 1000)
        m.y[i] = 220 + ((i * 90) % 400)
      } else {
        m.x[i] = 260 + ((i * 110) % 380)
        m.y[i] = 420 + ((i * 70) % 220)
      }
    }
    return
  }
  m.x[i] += m.vx[i] * dt
  const left = level >= 10 ? 80 : 220
  const right = level >= 10 ? 1320 : 680
  if (m.x[i] < left || m.x[i] > right) m.vx[i] *= -1
}
