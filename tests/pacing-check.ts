import { expect } from 'vitest'
import { DESK_MAP, PHONE_MAP } from './pacing-sim'
import { simulateRuns } from './pacing-prestige'
import type { BuyStyle } from './pacing-buy'

const OPTIMIZER: BuyStyle[] = ['saver', 'saver20', 'clicksave']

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
