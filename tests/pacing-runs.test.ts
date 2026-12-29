import { describe, expect, it } from 'vitest'
import { DESK_MAP, PHONE_MAP } from './pacing-sim'
import { simulateKeptRecipes, simulateRuns } from './pacing-prestige'
import type { BuyStyle } from './pacing-buy'

const STYLES: BuyStyle[] = ['smart', 'naive', 'click', 'max', 'ten', 'value', 'saver', 'saver20', 'clicksave']
const MAPS = [DESK_MAP, PHONE_MAP]
const SAMPLE_PERKS = [0, 1, 4, 63]
const OPTIMIZER: BuyStyle[] = ['saver', 'saver20', 'clicksave', 'max', 'ten']

export function checkRuns(style: BuyStyle, perks: number, mobile: boolean): void {
  const map = mobile ? PHONE_MAP : DESK_MAP
  const multi = simulateRuns(6, style, perks, 7, map, 5)
  const tag = style + ' ' + perks + ' ' + (mobile ? 'm' : 'd')
  expect(multi.runs[0].stalled, tag).toBe(false)
  const ratio = multi.runs[1].total / multi.runs[0].total
  expect(ratio, tag + ' ratio').toBeGreaterThanOrEqual(0.4)
  expect(ratio, tag + ' ratio').toBeLessThanOrEqual(0.66)
  const floor = OPTIMIZER.includes(style) ? 4 : 9
  for (let i = 0; i < multi.runs.length; i++) {
    const run = multi.runs[i]
    expect(run.stalled, tag + ' run ' + (i + 1)).toBe(false)
    expect(run.total, tag + ' run ' + (i + 1)).toBeGreaterThanOrEqual(120)
    for (let lv = 0; lv < run.times.length; lv++) {
      expect(run.times[lv], tag + ' run ' + (i + 1) + ' level ' + lv).toBeGreaterThanOrEqual(floor)
    }
  }
}

describe('prestige runs', () => {
  it('keeps a recipe reboot from collapsing the next value run', () => {
    for (const map of MAPS) {
      const pair = simulateKeptRecipes(6, 'value', 7, map)
      expect(pair.second.stalled).toBe(false)
      expect(pair.second.total).toBeGreaterThanOrEqual(120)
      expect(Math.min(...pair.second.times)).toBeGreaterThanOrEqual(9)
      expect(pair.second.total / pair.first.total).toBeLessThan(0.98)
    }
  }, 60000)

  it('samples runs 1 to 5 against the prestige pacing targets', () => {
    for (const perks of SAMPLE_PERKS) {
      for (const style of STYLES) {
        checkRuns(style, perks, false)
        checkRuns(style, perks, true)
      }
    }
  }, 240000)
})
