import { describe, expect, it } from 'vitest'
import { countAch, grantAchBits, emptyBits } from '../src/game/achievements'
import { milkBonusPct, milkMult, resetMilk, setMilkFromBits, MILK_STEP } from '../src/game/ach-milk'
import { autoPayout, clickPayout, syncStats } from '../src/game/stats'
import { emptyRun } from '../src/game/state'

describe('achievement milk boost', () => {
  it('adds a fixed percent of production per unlocked achievement', () => {
    resetMilk()
    expect(milkMult()).toBe(1)
    expect(MILK_STEP).toBe(0.01)
    let bits = emptyBits()
    bits = grantAchBits(bits, 'first')
    bits = grantAchBits(bits, 'clicks50')
    setMilkFromBits(bits)
    expect(countAch(bits)).toBe(2)
    expect(milkMult()).toBeCloseTo(1 + 2 * MILK_STEP)
    expect(milkBonusPct()).toBeCloseTo(2)
    setMilkFromBits(grantAchBits(emptyBits(), 'first'))
    expect(milkBonusPct()).toBeCloseTo(1)
  })

  it('scales click and auto payouts with the milk multiplier', () => {
    resetMilk()
    const run = emptyRun(0)
    run.autoBps = 10
    syncStats(run)
    const click0 = clickPayout(run)
    const auto0 = autoPayout(run)
    let bits = emptyBits()
    for (const id of ['first', 'clicks50', 'clicks500', 'upgrade'] as const) bits = grantAchBits(bits, id)
    setMilkFromBits(bits)
    expect(clickPayout(run)).toBeCloseTo(click0 * milkMult())
    expect(autoPayout(run)).toBeCloseTo(auto0 * milkMult())
    resetMilk()
  })
})
