import { describe, expect, it } from 'vitest'
import { applyClick, applyTick } from '../src/game/actions'
import { emptyRun, emptySave } from '../src/game/state'
import { canAdvance, isOneWay, lockLevel, tryAdvance } from '../src/game/progression'
import { combinedRate, recordClick, rollingClicks } from '../src/game/math'
import { LEVEL_COUNT, quotaOf, targetOf } from '../src/game/levels'
import { UPGRADES, upgradeCost } from '../src/game/upgrades'
import { BASE_PROD_SCALE } from '../src/game/prod-tune'

describe('progression math', () => {
  it('combines auto rate and rolling clicks', () => {
    const times = new Float64Array(8)
    recordClick(times, 0, 1000)
    recordClick(times, 1, 1400)
    expect(rollingClicks(times, 1500)).toBe(2)
    expect(combinedRate(3, 2, times, 1500)).toBe(7)
  })

  it('uses simple rising targets across 10 levels', () => {
    expect(LEVEL_COUNT).toBe(10)
    expect(targetOf(1)).toBe(6)
    expect(targetOf(10)).toBe(220000)
    expect(quotaOf(1)).toBeGreaterThan(0)
    for (let i = 2; i <= 10; i++) expect(targetOf(i)).toBeGreaterThan(targetOf(i - 1))
  })

  it('scales upgrade cost with owned levels', () => {
    const def = UPGRADES[0]
    expect(upgradeCost(def, 1)).toBeGreaterThan(upgradeCost(def, 0))
    expect(def.baseCost).toBe(245)
    expect(upgradeCost(def, 1)).toBe(Math.ceil(245 * 1.22))
    expect(UPGRADES[11].baseCost).toBe(31000)
    expect(UPGRADES.length).toBe(12)
  })
})

describe('one way level locking', () => {
  it('advances only when the target rate and level quota are reached', () => {
    const run = emptyRun(0)
    expect(canAdvance(run, 0)).toBe(false)
    expect(tryAdvance(run, 0)).toBe('stay')
    run.autoBps = targetOf(1) / BASE_PROD_SCALE
    expect(tryAdvance(run, 0)).toBe('stay')
    run.levelEarned = quotaOf(1)
    expect(tryAdvance(run, 0)).toBe('next')
    expect(run.level).toBe(2)
    expect(run.levelEarned).toBe(0)
  })

  it('refuses to move backward', () => {
    const run = emptyRun(0)
    run.level = 6
    expect(lockLevel(run, 3)).toBe(6)
    expect(lockLevel(run, 6)).toBe(6)
    expect(isOneWay(6, 5)).toBe(false)
    expect(isOneWay(6, 7)).toBe(true)
  })

  it('wins only from level 10 at target', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.level = 10
    save.run.levelEarned = quotaOf(10)
    save.run.autoBps = targetOf(10) / BASE_PROD_SCALE
    const result = applyTick(save, 0, 16, 0)
    expect(result.advanced).toBe('win')
  })

  it('counts a valid click toward rolling rate', () => {
    const save = emptySave(false)
    save.hasRun = true
    applyClick(save, 100, 0, 1, true, () => 1)
    expect(save.run.clicks).toBe(1)
    expect(save.run.total).toBeCloseTo(BASE_PROD_SCALE)
    expect(save.run.bakes).toBe(1)
    expect(save.run.levelEarned).toBeCloseTo(BASE_PROD_SCALE)
  })
})
