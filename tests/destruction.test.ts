import { describe, expect, it } from 'vitest'
import { applyClick, applyTick } from '../src/game/actions'
import { latchDestruction, levelDestruction } from '../src/game/progression'
import { emptySave } from '../src/game/state'
import { targetOf } from '../src/game/levels'

describe('scenery destruction latch', () => {
  it('keeps peak destruction after clicking stops', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.level = 2
    save.run.autoBps = targetOf(2) * 0.8
    applyTick(save, 1000, 16, 0, 0)
    const peak = latchDestruction(save.run, 1000)
    expect(peak).toBeGreaterThan(0.2)
    save.run.autoBps = 0
    applyTick(save, 4000, 16, 0, 0)
    expect(levelDestruction(save.run, 4000)).toBeGreaterThanOrEqual(peak)
    expect(save.run.peakDest).toBeGreaterThanOrEqual(peak)
  })

  it('resets the latch when the next level begins', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.level = 2
    save.run.autoBps = targetOf(2)
    applyClick(save, 500, 0, 0)
    expect(save.run.level).toBe(3)
    expect(save.run.peakDest).toBe(0)
  })
})
