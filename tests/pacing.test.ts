import { describe, expect, it } from 'vitest'
import { simulatePace } from './pacing-sim'

function sum(times: number[]): number {
  return times.reduce((a, b) => a + b, 0)
}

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
