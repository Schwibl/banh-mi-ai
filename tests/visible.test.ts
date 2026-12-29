import { describe, expect, it } from 'vitest'
import { applyCam, camScale, worldToScreen } from '../src/game/camera'
import { damageAt } from '../src/game/combat'
import { nearestLive } from '../src/game/hit'
import { isCivilian, minLive, ST_HIT, ST_LIVE } from '../src/game/kinds'
import { mapOf } from '../src/game/maps'
import { replenish } from '../src/game/replenish'
import { liveInside, resetWorld, seedHome } from '../src/game/spawn'
import { stepWorld } from '../src/game/step'
import { createWorld } from '../src/game/world'
import { pointScale, visibleBox } from '../src/game/view'

const SIZES = [[342, 400], [364, 426], [1044, 651], [1204, 831]] as const

function boot(level: number, cssW: number, cssH: number, mobile: boolean) {
  const w = createWorld(mobile, true)
  resetWorld(w, level)
  applyCam(w, level, 0, cssW, cssH)
  replenish(w, true)
  return w
}

function smashVisible(w: ReturnType<typeof createWorld>, cssW: number, cssH: number): boolean {
  const idx = nearestLive(w, cssW, cssH)
  if (idx < 0) return false
  if (w.state[idx] === ST_HIT) w.state[idx] = ST_LIVE
  damageAt(w, idx, 4)
  return true
}

describe('visible live targets', () => {
  it('keeps the visible floor through 120 s of rapid clicks on every level and canvas', () => {
    const cues: { x: number; y: number; word: number }[] = []
    for (const [cssW, cssH] of SIZES) {
      const mobile = cssW < 600
      for (let level = 1; level <= 10; level++) {
        const w = boot(level, cssW, cssH, mobile)
        const floor = minLive(level, mobile)
        expect(liveInside(w), 'boot L' + level + ' ' + cssW).toBeGreaterThanOrEqual(floor)
        for (let step = 0; step < 240; step++) {
          expect(smashVisible(w, cssW, cssH), 'click L' + level + ' ' + cssW + ' ' + step).toBe(true)
          replenish(w, true)
          for (let t = 0; t < 10; t++) stepWorld(w, 0.05, cues)
          applyCam(w, level, 0, cssW, cssH)
          expect(liveInside(w), 'L' + level + ' ' + cssW + 'x' + cssH + ' t' + step).toBeGreaterThanOrEqual(floor)
        }
      }
    }
  }, 20000)

  it('keeps same map live zoom at least 2x on landscape canvases', () => {
    const landscapes = [[1044, 651], [1204, 831], [1440, 900], [1920, 1080]] as const
    for (const [cssW, cssH] of landscapes) {
      for (let level = 2; level <= 10; level++) {
        if (mapOf(level) !== mapOf(level - 1)) continue
        const prev = boot(level - 1, cssW, cssH, false)
        const next = boot(level, cssW, cssH, false)
        const a = visibleBox(prev)
        const b = visibleBox(next)
        expect((b.x1 - b.x0) / (a.x1 - a.x0), 'L' + (level - 1) + ' to L' + level + ' ' + cssW).toBeGreaterThanOrEqual(2)
      }
    }
  })

  it('spawns replenished targets inside the visible inset', () => {
    const w = boot(5, 364, 426, true)
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_LIVE) while (w.hp[i] > 0) damageAt(w, i, 1)
    }
    replenish(w, true)
    const box = visibleBox(w)
    let live = 0
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE) continue
      live++
      expect(w.x[i]).toBeGreaterThanOrEqual(box.x0 - 1)
      expect(w.x[i]).toBeLessThanOrEqual(box.x1 + 1)
      expect(w.y[i]).toBeGreaterThanOrEqual(box.y0 - 1)
      expect(w.y[i]).toBeLessThanOrEqual(box.y1 + 1)
      const p = worldToScreen(w, w.x[i], w.y[i], 364, 426)
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(364)
    }
    expect(live).toBeGreaterThanOrEqual(minLive(5, true))
    expect(camScale(w, 364, 426)).toBeGreaterThan(0)
  })

  it('raises click points on a smaller visible canvas', () => {
    expect(pointScale(1200, 720)).toBe(1)
    expect(pointScale(1044, 651)).toBe(1)
    expect(pointScale(364, 426)).toBeGreaterThan(1)
    expect(pointScale(342, 400)).toBeGreaterThanOrEqual(pointScale(364, 426))
  })

  it('keeps a killed L5 seed from returning on the same spot', () => {
    const w = boot(5, 1044, 651, false)
    const cues: { x: number; y: number; word: number }[] = []
    let seed = -1
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] !== ST_LIVE || !isCivilian(w.kind[i])) continue
      if (!seedHome(w, w.kind[i], w.homeX[i], w.homeY[i])) continue
      seed = i
      break
    }
    expect(seed).toBeGreaterThanOrEqual(0)
    const kind = w.kind[seed]
    const hx = w.homeX[seed]
    const hy = w.homeY[seed]
    while (w.hp[seed] > 0 && (w.state[seed] === ST_LIVE || w.state[seed] === ST_HIT)) damageAt(w, seed, 8)
    replenish(w, true)
    for (let t = 0; t < 16; t++) {
      applyCam(w, 5, 0, 1044, 651)
      stepWorld(w, 0.05, cues)
    }
    let revived = false
    for (let i = 0; i < w.count; i++) {
      if (w.kind[i] !== kind) continue
      if (Math.abs(w.homeX[i] - hx) < 1 && Math.abs(w.homeY[i] - hy) < 1 && (w.state[i] === ST_LIVE || w.state[i] === ST_HIT)) revived = true
    }
    expect(revived).toBe(false)
  })
})
