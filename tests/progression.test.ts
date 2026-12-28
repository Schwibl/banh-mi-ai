import { describe, expect, it } from 'vitest'
import { applyClick, applyTick } from '../src/game/actions'
import { emptyRun, emptySave } from '../src/game/state'
import { canAdvance, isOneWay, lockLevel, tryAdvance } from '../src/game/progression'
import { combinedRate, destructionRatio, recordClick, rollingClicks } from '../src/game/math'
import { LEVEL_COUNT, targetOf } from '../src/game/levels'
import { UPGRADES, upgradeCost } from '../src/game/upgrades'

describe('progression math', () => {
  it('combines auto rate and rolling clicks', () => {
    const times = new Float64Array(8)
    recordClick(times, 0, 1000)
    recordClick(times, 1, 1400)
    expect(rollingClicks(times, 1500)).toBe(2)
    expect(combinedRate(3, 2, times, 1500)).toBe(7)
  })

  it('uses simple rising targets across 20 levels', () => {
    expect(LEVEL_COUNT).toBe(20)
    expect(targetOf(1)).toBe(16)
    expect(targetOf(20)).toBe(44500)
    for (let i = 2; i <= 20; i++) expect(targetOf(i)).toBeGreaterThan(targetOf(i - 1))
  })

  it('scales upgrade cost with owned levels', () => {
    const def = UPGRADES[0]
    expect(upgradeCost(def, 1)).toBeGreaterThan(upgradeCost(def, 0))
  })

  it('keeps level 1 scenery intact', () => {
    expect(destructionRatio(1, 100, 8)).toBe(0)
    expect(destructionRatio(2, 0, 16)).toBeGreaterThanOrEqual(0)
    expect(destructionRatio(6, 210, 210)).toBeGreaterThan(0.4)
  })
})

describe('one way level locking', () => {
  it('advances only when the target rate is reached', () => {
    const run = emptyRun(0)
    expect(canAdvance(run, 0)).toBe(false)
    expect(tryAdvance(run, 0)).toBe('stay')
    expect(run.level).toBe(1)
    run.autoBps = targetOf(1)
    expect(tryAdvance(run, 0)).toBe('next')
    expect(run.level).toBe(2)
  })

  it('refuses to move backward', () => {
    const run = emptyRun(0)
    run.level = 6
    expect(lockLevel(run, 3)).toBe(6)
    expect(lockLevel(run, 6)).toBe(6)
    expect(isOneWay(6, 5)).toBe(false)
    expect(isOneWay(6, 7)).toBe(true)
  })

  it('wins only from level 20 at target', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.level = 20
    save.run.autoBps = targetOf(20)
    const result = applyTick(save, 0, 16, 0, 1)
    expect(result.advanced).toBe('win')
  })

  it('counts a click toward rolling rate', () => {
    const save = emptySave(false)
    save.hasRun = true
    applyClick(save, 100, 0, 0)
    expect(save.run.clicks).toBe(1)
    expect(save.run.total).toBe(1)
  })
})
