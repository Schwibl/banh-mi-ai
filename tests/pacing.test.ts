import { describe, expect, it } from 'vitest'
import { simulatePace } from './pacing-sim'
import type { BuyStyle } from './pacing-buy'

function sum(times: number[]): number {
  return times.reduce((a, b) => a + b, 0)
}

const STYLES: BuyStyle[] = ['smart', 'naive', 'click', 'max', 'ten']
const ALL: BuyStyle[] = ['smart', 'naive', 'click', 'max', 'ten', 'value', 'saver', 'saver20', 'clicksave']
const FAST: BuyStyle[] = ['value', 'saver', 'saver20', 'clicksave']

describe('level pacing curve', () => {
  it('lets a 6 cps buyer finish in 8 to 12 minutes with every level between 20 s and 120 s', () => {
    const run = simulatePace(6, true)
    expect(run.stalled).toBe(false)
    expect(run.times.length).toBe(10)
    expect(run.total).toBeGreaterThanOrEqual(8 * 60)
    expect(run.total).toBeLessThanOrEqual(12 * 60)
    for (let i = 0; i < 10; i++) {
      expect(run.times[i], 'level ' + (i + 1)).toBeGreaterThanOrEqual(20)
      expect(run.times[i], 'level ' + (i + 1)).toBeLessThanOrEqual(120)
    }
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
    expect(run.times.length).toBe(10)
    expect(run.total).toBeGreaterThanOrEqual(8 * 60)
    expect(run.total).toBeLessThanOrEqual(12 * 60)
    for (let i = 0; i < 10; i++) {
      expect(run.times[i], 'naive level ' + (i + 1)).toBeGreaterThanOrEqual(20)
      expect(run.times[i], 'naive level ' + (i + 1)).toBeLessThanOrEqual(120)
    }
  })

  it('keeps every 6 cps buying style between 20 s and 120 s per level and 8 to 12 minutes total', () => {
    for (const style of STYLES) {
      const run = simulatePace(6, true, 40 * 60 * 1000, false, false, { style })
      expect(run.stalled, style).toBe(false)
      expect(run.total, style).toBeGreaterThanOrEqual(8 * 60)
      expect(run.total, style).toBeLessThanOrEqual(12 * 60)
      for (let i = 0; i < 10; i++) {
        expect(run.times[i], style + ' level ' + (i + 1)).toBeGreaterThanOrEqual(20)
        expect(run.times[i], style + ' level ' + (i + 1)).toBeLessThanOrEqual(120)
      }
    }
  }, 30000)

  it('keeps saving 6 cps buyers at or above 20 s per level and 6.5 minutes total', () => {
    for (const style of FAST) {
      for (const seed of [7, 11, 123]) {
        const run = simulatePace(6, true, 40 * 60 * 1000, false, false, { style, seed })
        expect(run.stalled, style + ' ' + seed).toBe(false)
        expect(run.total, style + ' ' + seed).toBeGreaterThanOrEqual(6.5 * 60)
        expect(run.total, style + ' ' + seed).toBeLessThanOrEqual(12 * 60)
        for (let i = 0; i < 10; i++) {
          expect(run.times[i], style + ' ' + seed + ' level ' + (i + 1)).toBeGreaterThanOrEqual(20)
          expect(run.times[i], style + ' ' + seed + ' level ' + (i + 1)).toBeLessThanOrEqual(120)
        }
      }
    }
  }, 60000)

  it('keeps every 3 cps buying style at or under 180 s per level', () => {
    for (const style of ALL) {
      const run = simulatePace(3, true, 50 * 60 * 1000, false, false, { style })
      expect(run.stalled, style).toBe(false)
      for (let i = 0; i < 10; i++) {
        expect(run.times[i], style + ' 3cps level ' + (i + 1)).toBeLessThanOrEqual(180)
      }
      expect(run.times[3], style + ' 3cps L4 headroom').toBeLessThanOrEqual(150)
    }
  }, 60000)

  it('keeps golden clicks from collapsing 6 cps pacing', () => {
    for (const style of ALL) {
      for (const seed of [7, 11, 123]) {
        const run = simulatePace(6, true, 40 * 60 * 1000, false, false, { style, goldens: true, seed })
        expect(run.stalled, style + ' golden ' + seed).toBe(false)
        const floor = FAST.includes(style) ? 6.5 * 60 : 8 * 60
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
