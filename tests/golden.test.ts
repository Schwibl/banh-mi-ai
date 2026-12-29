import { describe, expect, it } from 'vitest'
import { applyGolden, applyTick } from '../src/game/actions'
import { clickGolden, forceGolden, GOLDEN_LIFE_MS, luckyGain, stepGolden } from '../src/game/golden'
import { quotaOf } from '../src/game/levels'
import { emptySave } from '../src/game/state'
import { autoPayout, clickPayout } from '../src/game/stats'

describe('golden banh mi', () => {
  it('spawns after the wait and hides after 10 seconds', () => {
    const save = emptySave(true)
    save.run.goldenWaitMs = 100
    save.run.goldenLifeMs = 0
    expect(stepGolden(save.run, 40, () => 0)).toBe('none')
    expect(stepGolden(save.run, 70, () => 0)).toBe('spawn')
    expect(save.run.goldenLifeMs).toBe(GOLDEN_LIFE_MS)
    expect(stepGolden(save.run, GOLDEN_LIFE_MS, () => 0)).toBe('hide')
    expect(save.run.goldenLifeMs).toBe(0)
    expect(save.run.goldenWaitMs).toBeGreaterThanOrEqual(60000)
  })

  it('grants frenzy, lucky batch, and click storm', () => {
    const frenzy = emptySave(true)
    frenzy.hasRun = true
    frenzy.run.autoBps = 10
    forceGolden(frenzy.run, 0)
    expect(clickGolden(frenzy.run, 0, () => 0)).toBe(0)
    expect(frenzy.run.frenzyLeft).toBe(30000)
    expect(autoPayout(frenzy.run)).toBe(70)
    applyTick(frenzy, 1000, 1000, 0)
    expect(frenzy.run.total).toBeCloseTo(70)
    stepGolden(frenzy.run, 30000, () => 0)
    expect(frenzy.run.frenzyLeft).toBe(0)

    const lucky = emptySave(true)
    lucky.hasRun = true
    lucky.run.autoBps = 2
    forceGolden(lucky.run, 1)
    const expectGain = luckyGain(lucky.run, 0)
    expect(expectGain).toBe(Math.min(quotaOf(1) * 0.15, 2 * 600))
    expect(applyGolden(lucky, 0)?.effect).toBe(1)
    expect(lucky.run.total).toBeCloseTo(expectGain)

    const storm = emptySave(true)
    storm.hasRun = true
    forceGolden(storm.run, 2)
    expect(clickGolden(storm.run, 0)).toBe(2)
    expect(storm.run.stormLeft).toBe(12000)
    expect(clickPayout(storm.run)).toBe(10)
  })

  it('ignores a click when no golden is live', () => {
    const save = emptySave(true)
    expect(clickGolden(save.run, 0)).toBeNull()
  })
})
