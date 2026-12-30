import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld, revealLevel } from '../src/game/spawn'
import { applyCam, camScale, worldToScreen } from '../src/game/camera'
import { replenish } from '../src/game/replenish'
import { camArea, camOf, isSwap, mapOf, mapPad, mapPadX, WORLD_H, WORLD_W } from '../src/game/maps'
import { settledCam } from '../src/game/cam-fit'
import { swapEnds, swapMarkPx } from '../src/game/cam-swap'
import { MARKS } from '../src/engine/labels'
import { MAP1_EAST_X0, MAP1_H, MAP1_RIVER_X0, MAP1_SAND_X0, MAP1_SEA_X0, MAP1_STAND_X, MAP1_STAND_Y, MAP1_W, map1River } from '../src/game/map1'
import { K_STAND } from '../src/game/kinds'
import { damageAt } from '../src/game/combat'
import { ST_DEAD, ST_LIVE } from '../src/game/kinds'

function boot(level: number) {
  const w = createWorld(false, true)
  resetWorld(w, level)
  applyCam(w, level, 0)
  replenish(w, true)
  return w
}

function inside(level: number, x: number, y: number): boolean {
  const cam = camOf(level)
  return x >= cam.x && x <= cam.x + cam.w && y >= cam.y && y <= cam.y + cam.h
}

describe('nested map continuity', () => {
  it('keeps the same map id on every same map level step', () => {
    expect(mapOf(1)).toBe(1)
    expect(mapOf(2)).toBe(1)
    expect(mapOf(3)).toBe(1)
    expect(mapOf(4)).toBe(1)
    expect(mapOf(5)).toBe(2)
    expect(mapOf(6)).toBe(2)
    expect(mapOf(7)).toBe(3)
    expect(mapOf(8)).toBe(3)
    expect(mapOf(9)).toBe(4)
    expect(mapOf(10)).toBe(4)
    expect(isSwap(3, 4)).toBe(false)
    expect(isSwap(4, 5)).toBe(true)
  })

  it('widens the live camera scale by at least 2x on every same map step', () => {
    const landscapes = [[884, 471], [1044, 651], [1204, 831], [1280, 720], [1440, 900], [1920, 1080]] as const
    for (const [cssW, cssH] of landscapes) {
      for (let level = 2; level <= 10; level++) {
        if (mapOf(level) !== mapOf(level - 1)) continue
        const prev = createWorld(false, true)
        resetWorld(prev, level - 1)
        applyCam(prev, level - 1, 0, cssW, cssH)
        const next = createWorld(false, true)
        resetWorld(next, level)
        applyCam(next, level, 0, cssW, cssH)
        const zoom = camScale(prev, cssW, cssH) / camScale(next, cssW, cssH)
        expect(zoom, 'L' + (level - 1) + ' to L' + level + ' ' + cssW + 'x' + cssH).toBeGreaterThanOrEqual(2)
        const areaMin = mapOf(level) === 1 ? 2.5 : 2
        expect(camArea(level) / camArea(level - 1), 'L' + (level - 1) + ' to L' + level + ' area').toBeGreaterThanOrEqual(areaMin)
      }
    }
  })

  it('frames Earth and the Moon together on a narrow L7 canvas', () => {
    const cam = settledCam(7, 390, 844)
    expect(cam.x).toBeLessThan(820)
    expect(cam.x + cam.w).toBeGreaterThan(1140 + 65)
    expect(cam.y).toBeLessThan(270 - 65)
    expect(cam.y + cam.h).toBeGreaterThan(440)
    expect(cam.w / cam.h).toBeCloseTo(390 / 844, 3)
  })

  it('keeps the Moon fully inside the desktop L7 view', () => {
    const views = [[884, 471], [1044, 651], [1204, 831]] as const
    for (const [cssW, cssH] of views) {
      const w = createWorld(false, true)
      resetWorld(w, 7)
      applyCam(w, 7, 0, cssW, cssH)
      const moon = worldToScreen(w, 1140, 270, cssW, cssH)
      const radius = 65 * moon.s
      expect(moon.x - radius, cssW + ' moon left').toBeGreaterThan(4)
      expect(moon.x + radius, cssW + ' moon right').toBeLessThan(cssW - 4)
      expect(moon.y - radius, cssW + ' moon top').toBeGreaterThan(4)
      expect(moon.y + radius, cssW + ' moon bottom').toBeLessThan(cssH - 4)
    }
  })

  it('matches phone L8 and L10 cameras to the canvas aspect', () => {
    for (const [cssW, cssH] of [[342, 400], [364, 426]] as const) {
      for (const level of [8, 10]) {
        const cam = settledCam(level, cssW, cssH)
        expect(cam.w / cam.h).toBeCloseTo(cssW / cssH, 3)
      }
    }
  })

  it('places LAOS west of Hanoi on the Laos side of the border', () => {
    const laos = MARKS.find((mark) => mark.en === 'LAOS')
    const hanoi = MARKS.find((mark) => mark.en === 'HANOI')
    expect(laos?.x).toBeGreaterThanOrEqual(620)
    expect(laos?.x).toBeLessThan(680)
    expect(laos?.y).toBeGreaterThan(500)
    expect(laos?.y).toBeLessThan(522)
    expect(laos!.x).toBeLessThan(hanoi!.x - 60)
  })

  it('matches landmark size across every map swap', () => {
    for (const [cssW, cssH] of [[342, 400], [364, 426], [884, 471], [1044, 651], [1204, 831]] as const) {
      for (const [fromLevel, toLevel] of [[4, 5], [6, 7], [8, 9]] as const) {
        const from = createWorld(cssW <= 599, true)
        resetWorld(from, fromLevel)
        applyCam(from, fromLevel, 0, cssW, cssH)
        const to = createWorld(cssW <= 599, true)
        resetWorld(to, toLevel)
        applyCam(to, toLevel, 0, cssW, cssH)
        const ends = swapEnds(fromLevel, toLevel, cssW, cssH)
        expect(Math.abs(ends.from.w - from.camW), 'L' + fromLevel + ' from cam ' + cssW).toBeLessThan(1)
        expect(Math.abs(ends.to.w - to.camW), 'L' + toLevel + ' to cam ' + cssW).toBeLessThan(1)
        expect(ends.wide.w, 'L' + fromLevel + ' wide ' + cssW).toBeGreaterThan(from.camW * 1.4)
        const marks = swapMarkPx(fromLevel, cssW, cssH)
        const playOut = (fromLevel === 4 ? from.camW : fromLevel === 6 ? 168 : 1180) * camScale(from, cssW, cssH)
        expect(marks.out / Math.max(1, playOut), 'L' + fromLevel + ' play mark ' + cssW).toBeGreaterThan(0.2)
        expect(playOut, 'L' + fromLevel + ' play out ' + cssW).toBeGreaterThan(marks.out)
        expect((fromLevel === 4 ? to.camW : fromLevel === 6 ? 412 : 240) * camScale(to, cssW, cssH), 'L' + fromLevel + ' play inn ' + cssW).toBeGreaterThan(8)
        const mapId = mapOf(fromLevel)
        const padX = mapPadX(mapId)
        const pad = mapPad(mapId)
        const right = mapId === 1 ? MAP1_W + padX : WORLD_W + padX
        const bottom = mapId === 1 ? MAP1_H + pad : WORLD_H + pad
        expect(ends.wide.x, 'L' + fromLevel + ' wide left ' + cssW).toBeGreaterThanOrEqual(-padX - 1)
        expect(ends.wide.y, 'L' + fromLevel + ' wide top ' + cssW).toBeGreaterThanOrEqual(-pad - 1)
        expect(ends.wide.x + ends.wide.w, 'L' + fromLevel + ' wide right ' + cssW).toBeLessThanOrEqual(right + 1)
        expect(ends.wide.y + ends.wide.h, 'L' + fromLevel + ' wide bottom ' + cssW).toBeLessThanOrEqual(bottom + 1)
      }
    }
  })

  it('keeps the Han River and My Khe beach inside the L4 camera', () => {
    const cam = camOf(4)
    expect(cam.x).toBeLessThan(MAP1_RIVER_X0)
    expect(cam.x + cam.w).toBeGreaterThan(MAP1_SEA_X0)
    expect(map1River(5200, 1800)).toBe(false)
    expect(map1River(7600, 1800)).toBe(true)
    expect(map1River(4410, 1968)).toBe(false)
    expect(MAP1_SAND_X0).toBeGreaterThan(MAP1_EAST_X0)
    const beach = MARKS.find((mark) => mark.en === 'MY KHE BEACH')
    const sontra = MARKS.find((mark) => mark.en === 'SƠN TRÀ')
    expect(beach?.x).toBeGreaterThan(MAP1_SAND_X0)
    expect(beach?.x).toBeLessThan(MAP1_SEA_X0)
    expect(sontra?.x).toBeGreaterThan(5600)
    expect(sontra?.x).toBeLessThan(7200)
    expect(sontra?.ru).toBe('ШОНЧА')
    expect(MARKS.find((mark) => mark.en === 'MARBLE MOUNTAINS')?.ru).toBe('МРАМОРНЫЕ ГОРЫ')
    const l3 = camOf(3)
    expect(l3.x + l3.w).toBeLessThan(MAP1_EAST_X0)
    const l4 = boot(4)
    const cover = Math.max(350 / l4.camW, 219 / l4.camH)
    expect(camScale(l4, 350, 219)).toBeCloseTo(cover)
  })

  it('keeps the stand inside the L3 and L4 views', () => {
    expect(inside(3, MAP1_STAND_X, MAP1_STAND_Y)).toBe(true)
    expect(inside(4, MAP1_STAND_X, MAP1_STAND_Y)).toBe(true)
    const l3 = boot(3)
    const l4 = boot(4)
    expect(l3.mapId).toBe(1)
    expect(l4.mapId).toBe(1)
    let stand3 = false
    let stand4 = false
    for (let i = 0; i < l3.count; i++) {
      if (l3.kind[i] === K_STAND && Math.abs(l3.homeX[i] - MAP1_STAND_X) < 2) stand3 = true
    }
    for (let i = 0; i < l4.count; i++) {
      if (l4.kind[i] === K_STAND && Math.abs(l4.homeX[i] - MAP1_STAND_X) < 2) stand4 = true
    }
    expect(stand3).toBe(true)
    expect(stand4).toBe(true)
  })

  it('keeps L3 destruction when revealing the Han River level', () => {
    const w = boot(3)
    let target = -1
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_LIVE && w.kind[i] === K_STAND) { target = i; break }
    }
    expect(target).toBeGreaterThanOrEqual(0)
    const id = w.id[target]
    while (w.hp[target] > 0) damageAt(w, target, 1)
    revealLevel(w, 4)
    applyCam(w, 4, 0)
    let found = false
    for (let i = 0; i < w.count; i++) {
      if (w.id[i] === id) {
        found = true
        expect(w.state[i] === ST_DEAD || w.state[i] === 2).toBe(true)
      }
    }
    expect(found).toBe(true)
    expect(w.mapId).toBe(1)
  })
})
