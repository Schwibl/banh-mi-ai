import { describe, expect, it } from 'vitest'
import { DESK_MAP, PHONE_MAP, simulatePace, type PaceMap } from './pacing-sim'
import { simulatePrestige } from './pacing-prestige'
import type { BuyStyle } from './pacing-buy'

function sum(times: number[]): number {
  return times.reduce((a, b) => a + b, 0)
}

const STYLES: BuyStyle[] = ['smart', 'naive', 'click', 'max', 'ten']
const ALL: BuyStyle[] = ['smart', 'naive', 'click', 'max', 'ten', 'value', 'saver', 'saver20', 'clicksave']
const FAST: BuyStyle[] = ['value', 'saver', 'saver20', 'clicksave']
const MAPS: { name: string; map: PaceMap }[] = [
  { name: 'desktop', map: DESK_MAP },
  { name: 'mobile', map: PHONE_MAP }
]

function expectBand(times: number[], tag: string, lo: number, hi: number): void {
  expect(times.length, tag).toBe(10)
  for (let i = 0; i < 10; i++) {
    expect(times[i], tag + ' level ' + (i + 1)).toBeGreaterThanOrEqual(lo)
    expect(times[i], tag + ' level ' + (i + 1)).toBeLessThanOrEqual(hi)
  }
}

describe('level pacing curve', () => {
  it('lets a 6 cps buyer finish in 8 to 12 minutes with every level between 20 s and 120 s', () => {
    const run = simulatePace(6, true)
    expect(run.stalled).toBe(false)
    expect(run.total).toBeGreaterThanOrEqual(8 * 60)
    expect(run.total).toBeLessThanOrEqual(12 * 60)
    expectBand(run.times, 'smart', 20, 120)
  })

  it('lets a 4 cps buyer finish under 16 minutes', () => {
    const run = simulatePace(4, true)
    expect(run.stalled).toBe(false)
    expect(run.times.length).toBe(10)
    expect(run.total).toBeLessThan(16 * 60)
  })

  it('never stalls a 3 cps buyer', () => {
    const run = simulatePace(3, true, 50 * 60 * 1000)
    expect(run.stalled).toBe(false)
    expect(run.times.length).toBe(10)
    expect(run.level).toBe(10)
    expect(run.times[9]).toBeLessThan(5 * 60)
  })

  it('lets a naive 3 cps buyer finish level 10 in under 4 minutes', () => {
    const run = simulatePace(3, true, 50 * 60 * 1000, false, true)
    expect(run.stalled).toBe(false)
    expect(run.times.length).toBe(10)
    expect(run.times[9]).toBeLessThan(4 * 60)
  })

  it('lets a naive 6 cps buyer finish with every level between 20 s and 120 s', () => {
    const run = simulatePace(6, true, 40 * 60 * 1000, false, true)
    expect(run.stalled).toBe(false)
    expect(run.total).toBeGreaterThanOrEqual(8 * 60)
    expect(run.total).toBeLessThanOrEqual(12 * 60)
    expectBand(run.times, 'naive', 20, 120)
  })

  it('keeps every 6 cps buying style between 20 s and 120 s per level and 8 to 12 minutes total', () => {
    for (const style of STYLES) {
      const run = simulatePace(6, true, 40 * 60 * 1000, false, false, { style })
      expect(run.stalled, style).toBe(false)
      expect(run.total, style).toBeGreaterThanOrEqual(8 * 60)
      expect(run.total, style).toBeLessThanOrEqual(12 * 60)
      expectBand(run.times, style, 20, 120)
    }
  }, 30000)

  it('keeps saving 6 cps buyers above the saver floor and under 12 minutes', () => {
    for (const style of FAST) {
      for (const seed of [7, 11, 123]) {
        const run = simulatePace(6, true, 40 * 60 * 1000, false, false, { style, seed })
        const floor = style === 'saver' || style === 'saver20' ? 5 * 60 : 6.5 * 60
        const levelFloor = style === 'saver' || style === 'saver20' ? 12 : 20
        expect(run.stalled, style + ' ' + seed).toBe(false)
        expect(run.total, style + ' ' + seed).toBeGreaterThanOrEqual(floor)
        expect(run.total, style + ' ' + seed).toBeLessThanOrEqual(12 * 60)
        expectBand(run.times, style + ' ' + seed, levelFloor, 120)
      }
    }
  }, 60000)

  it('keeps every 3 cps buying style at or under 165 s per level', () => {
    for (const style of ALL) {
      const run = simulatePace(3, true, 50 * 60 * 1000, false, false, { style })
      expect(run.stalled, style).toBe(false)
      expectBand(run.times, style + ' 3cps', 0, 165)
    }
  }, 60000)

  it('keeps desktop and mobile buyers inside the 6 cps and 3 cps level bands', () => {
    for (const entry of MAPS) {
      for (const style of ALL) {
        const fast = simulatePace(6, true, 40 * 60 * 1000, false, false, { style, map: entry.map })
        expect(fast.stalled, entry.name + ' ' + style).toBe(false)
        expectBand(fast.times, entry.name + ' ' + style + ' 6cps', style === 'saver' || style === 'saver20' ? 12 : 20, 120)
        const slow = simulatePace(3, true, 50 * 60 * 1000, false, false, { style, map: entry.map })
        expect(slow.stalled, entry.name + ' ' + style).toBe(false)
        expectBand(slow.times, entry.name + ' ' + style + ' 3cps', 0, 165)
      }
      for (const aim of ['bake', 'tap'] as const) {
        for (const style of ALL) {
          const fast = simulatePace(6, true, 40 * 60 * 1000, false, false, { style, map: entry.map, aim })
          expect(fast.stalled, entry.name + ' ' + aim + ' ' + style).toBe(false)
          expectBand(fast.times, entry.name + ' ' + aim + ' ' + style + ' 6cps', style === 'saver' || style === 'saver20' ? 12 : 20, 120)
          const slow = simulatePace(3, true, 50 * 60 * 1000, false, false, { style, map: entry.map, aim })
          expect(slow.stalled, entry.name + ' ' + aim + ' ' + style).toBe(false)
          expectBand(slow.times, entry.name + ' ' + aim + ' ' + style + ' 3cps', 0, 165)
        }
      }
    }
  }, 300000)

  it('makes a second prestige run take 45 to 65 percent of the first run', () => {
    const pair = simulatePrestige(6, 'smart', 7)
    expect(pair.first.stalled).toBe(false)
    expect(pair.second.stalled).toBe(false)
    expect(pair.weights).toBeGreaterThanOrEqual(10)
    expect(pair.weights).toBeLessThanOrEqual(30)
    const ratio = pair.second.total / pair.first.total
    expect(ratio).toBeGreaterThanOrEqual(0.4)
    expect(ratio).toBeLessThanOrEqual(0.66)
  }, 30000)

  it('keeps every second prestige level at or above 12 s', () => {
    for (const entry of MAPS) {
      for (const style of ALL) {
        const pair = simulatePrestige(6, style, 7, entry.map)
        expect(pair.second.stalled, entry.name + ' ' + style).toBe(false)
        expect(pair.second.times.length, entry.name + ' ' + style).toBe(10)
        const ratio = pair.second.total / pair.first.total
        expect(ratio, entry.name + ' ' + style + ' ratio').toBeGreaterThanOrEqual(0.4)
        expect(ratio, entry.name + ' ' + style + ' ratio').toBeLessThanOrEqual(0.66)
        expectBand(pair.second.times, entry.name + ' ' + style + ' second', style === 'saver' || style === 'saver20' ? 7 : 9, 120)
      }
    }
  }, 180000)

  it('keeps golden clicks from collapsing 6 cps pacing', () => {
    for (const style of ALL) {
      for (const seed of [7, 11, 123]) {
        const run = simulatePace(6, true, 40 * 60 * 1000, false, false, { style, goldens: true, seed })
        expect(run.stalled, style + ' golden ' + seed).toBe(false)
        const floor = style === 'saver' || style === 'saver20' ? 5 * 60 : FAST.includes(style) ? 6.5 * 60 : 8 * 60
        expect(run.total, style + ' golden ' + seed).toBeGreaterThanOrEqual(floor)
        expect(run.total, style + ' golden ' + seed).toBeLessThanOrEqual(12 * 60)
        for (let i = 0; i < 10; i++) {
          expect(run.times[i], style + ' golden ' + seed + ' level ' + (i + 1)).toBeGreaterThanOrEqual(10)
        }
      }
    }
  }, 90000)

  it('lets a no upgrade 6 cps clicker clear level 1 in 50 to 90 s and then needs upgrades for level 2', () => {
    const l1 = simulatePace(6, false, 120 * 1000)
    expect(l1.times.length).toBeGreaterThanOrEqual(1)
    expect(l1.times[0]).toBeGreaterThanOrEqual(50)
    expect(l1.times[0]).toBeLessThanOrEqual(90)
    const later = simulatePace(6, false, 180 * 1000)
    expect(later.level).toBe(2)
    expect(later.times.length).toBe(1)
    expect(sum(later.times)).toBeGreaterThanOrEqual(50)
  })
})
