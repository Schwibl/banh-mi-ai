import { describe, expect, it } from 'vitest'
import { DESK_MAP, PHONE_MAP } from './pacing-sim'
import { simulateKeptRecipes, simulateRuns } from './pacing-prestige'
import type { BuyStyle } from './pacing-buy'

const STYLES: BuyStyle[] = ['smart', 'naive', 'click', 'max', 'ten', 'value', 'saver', 'saver20', 'clicksave']
const MAPS = [DESK_MAP, PHONE_MAP]

function checkRuns(style: BuyStyle, perks: number, mobile: boolean): void {
  const map = mobile ? PHONE_MAP : DESK_MAP
  const multi = simulateRuns(6, style, perks, 7, map, 5)
  const tag = style + ' ' + perks + ' ' + (mobile ? 'm' : 'd')
  expect(multi.runs[0].stalled, tag).toBe(false)
  const ratio = multi.runs[1].total / multi.runs[0].total
  expect(ratio, tag + ' ratio').toBeGreaterThanOrEqual(0.45)
  expect(ratio, tag + ' ratio').toBeLessThanOrEqual(0.66)
  for (let i = 0; i < multi.runs.length; i++) {
    const run = multi.runs[i]
    expect(run.stalled, tag + ' run ' + (i + 1)).toBe(false)
    expect(run.total, tag + ' run ' + (i + 1)).toBeGreaterThanOrEqual(120)
    for (let lv = 0; lv < run.times.length; lv++) {
      expect(run.times[lv], tag + ' run ' + (i + 1) + ' level ' + lv).toBeGreaterThanOrEqual(9.5)
    }
    if (i >= 2) expect(run.total <= multi.runs[0].total * 0.75, tag + ' gentle').toBe(true)
    if (i === 4) expect(run.total <= multi.runs[1].total * 1.12, tag + ' late').toBe(true)
  }
}

describe('prestige runs', () => {
  it('keeps a recipe reboot from collapsing the next value run', () => {
    for (const map of MAPS) {
      const pair = simulateKeptRecipes(6, 'value', 7, map)
      expect(pair.second.stalled).toBe(false)
      expect(pair.second.total).toBeGreaterThanOrEqual(120)
      expect(Math.min(...pair.second.times)).toBeGreaterThanOrEqual(9.5)
    }
  }, 60000)

  it('keeps runs 1 to 5 inside the prestige pacing targets', () => {
    for (let perks = 0; perks < 64; perks++) {
      for (const style of STYLES) {
        checkRuns(style, perks, false)
        checkRuns(style, perks, true)
      }
    }
  }, 3600000)
})
