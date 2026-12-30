import { describe, expect, it } from 'vitest'
import { DESK_MAP, PHONE_MAP } from './pacing-sim'
import { simulateKeptRecipes } from './pacing-prestige'
import { checkRuns } from './pacing-check'
import type { BuyStyle } from './pacing-buy'

const STYLES: BuyStyle[] = ['smart', 'naive', 'click', 'max', 'ten', 'value', 'saver', 'saver20', 'clicksave']
const MAPS = [DESK_MAP, PHONE_MAP]
const SAMPLE_PERKS = [0, 1, 4, 63]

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

  for (const perks of SAMPLE_PERKS) {
    it('samples perk mask ' + perks + ' on desktop across runs 1 to 5', () => {
      for (const style of STYLES) checkRuns(style, perks, false)
    }, 120000)
    it('samples perk mask ' + perks + ' on mobile across runs 1 to 5', () => {
      for (const style of STYLES) checkRuns(style, perks, true)
    }, 120000)
  }
})
