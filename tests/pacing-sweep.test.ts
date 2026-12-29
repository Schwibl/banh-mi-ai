import { describe, it } from 'vitest'
import { checkRuns } from './pacing-runs.test'
import type { BuyStyle } from './pacing-buy'

const STYLES: BuyStyle[] = ['smart', 'naive', 'click', 'max', 'ten', 'value', 'saver', 'saver20', 'clicksave']

describe('prestige sweep', () => {
  it('plays every buyer and perk mask across runs 1 to 5', () => {
    for (let perks = 0; perks < 64; perks++) {
      for (const style of STYLES) {
        checkRuns(style, perks, false)
        checkRuns(style, perks, true)
      }
    }
  }, 3600000)
})
