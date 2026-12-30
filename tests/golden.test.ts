import { describe, expect, it } from 'vitest'
import { applyGolden, applyTick } from '../src/game/actions'
import { clickGolden, forceGolden, FRENZY_MS, GOLDEN_LIFE_MS, luckyGain, STORM_MS, stepGolden } from '../src/game/golden'
import { quotaOf, targetOf } from '../src/game/levels'
import { canAdvance, tryAdvance } from '../src/game/progression'
import { emptySave } from '../src/game/state'
import { prodBoost } from '../src/game/ach-milk'
import { BASE_PROD_SCALE } from '../src/game/prod-tune'
import { autoPayout, clickPayout, clickPayoutBase } from '../src/game/stats'

describe('golden banh mi', () => {
  it('spawns after the wait and hides after 10 seconds', () => {
    const save = emptySave(true)
    save.run.goldenWaitMs = 100
    save.run.goldenLifeMs = 0
    expect(stepGolden(save.run, 40, () => 0)).toBe('none')
    expect(stepGolden(save.run, 70, () => 0)).toBe('spawn')
    expect(save.run.goldenLifeMs).toBe(GOLDEN_LIFE_MS)
    expect(save.run.goldenY).toBeGreaterThanOrEqual(36)
    expect(stepGolden(save.run, GOLDEN_LIFE_MS, () => 0)).toBe('hide')
    expect(save.run.goldenLifeMs).toBe(0)
    expect(save.run.goldenWaitMs).toBeGreaterThanOrEqual(120000)
  })

  it('grants frenzy, lucky batch, and click storm', () => {
    const frenzy = emptySave(true)
    frenzy.hasRun = true
    frenzy.run.autoBps = 10
    forceGolden(frenzy.run, 0)
    expect(clickGolden(frenzy.run, 0, () => 0)).toBe(0)
    expect(frenzy.run.frenzyLeft).toBe(FRENZY_MS)
    expect(autoPayout(frenzy.run)).toBeCloseTo(30 * BASE_PROD_SCALE)
    applyTick(frenzy, 1000, 1000, 0)
    expect(frenzy.run.total).toBeCloseTo(30 * BASE_PROD_SCALE)
    stepGolden(frenzy.run, FRENZY_MS, () => 0)
    expect(frenzy.run.frenzyLeft).toBe(0)

    const lucky = emptySave(true)
    lucky.hasRun = true
    lucky.run.autoBps = 0
    forceGolden(lucky.run, 1)
    const expectGain = luckyGain(lucky.run, 0)
    expect(expectGain).toBeGreaterThanOrEqual(Math.max(quotaOf(1) * 0.05, 20))
    expect(expectGain).toBeLessThanOrEqual(quotaOf(1) * 0.1)
    expect(applyGolden(lucky, 0)?.effect).toBe(1)
    expect(lucky.run.total).toBeCloseTo(expectGain)

    const storm = emptySave(true)
    storm.hasRun = true
    storm.run.autoBps = 100
    storm.run.recipes = 1 << 1
    forceGolden(storm.run, 2)
    expect(clickGolden(storm.run, 0)).toBe(2)
    expect(storm.run.stormLeft).toBe(STORM_MS)
    expect(clickPayoutBase(storm.run)).toBeCloseTo(2 * BASE_PROD_SCALE)
    expect(clickPayout(storm.run)).toBeCloseTo(10 * BASE_PROD_SCALE)
  })

  it('caps boost income and ignores boosts for the rate gate', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = targetOf(1) - 1
    save.run.levelEarned = quotaOf(1)
    forceGolden(save.run, 0)
    clickGolden(save.run, 0, () => 0)
    expect(canAdvance(save.run, 0)).toBe(false)
    save.run.levelEarned = 0
    save.run.autoBps = 1000
    save.run.boostRoom = 5
    const before = save.run.total
    applyTick(save, 100, 100, 0)
    expect(save.run.total - before).toBeCloseTo(1000 * BASE_PROD_SCALE * 0.1 + 5)
    expect(save.run.frenzyLeft).toBe(0)
    expect(save.run.boostRoom).toBe(0)
    expect(autoPayout(save.run)).toBeCloseTo(1000 * prodBoost())
  })

  it('ends an active boost when the level advances', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = targetOf(1) / BASE_PROD_SCALE
    save.run.levelEarned = quotaOf(1)
    save.run.frenzyLeft = 8000
    save.run.boostRoom = 40
    expect(tryAdvance(save.run, 0)).toBe('next')
    expect(save.run.frenzyLeft).toBe(0)
    expect(save.run.stormLeft).toBe(0)
    expect(save.run.boostRoom).toBe(0)
  })

  it('ignores a click when no golden is live', () => {
    const save = emptySave(true)
    expect(clickGolden(save.run, 0)).toBeNull()
  })
})
