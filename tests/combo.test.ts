import { describe, expect, it } from 'vitest'
import { applyClick, applyTick } from '../src/game/actions'
import { COMBO_CAP, comboMul } from '../src/game/combo'
import { CRIT_MUL, rollCrit } from '../src/game/crit'
import { emptySave } from '../src/game/state'
import { BASE_PROD_SCALE, milkMult } from '../src/game/ach-milk'
import { simulatePace } from './pacing-sim'

describe('combo and crit clicks', () => {
  it('builds combo on each hit and scales click power to 1.5 at 20', () => {
    const save = emptySave(true)
    save.hasRun = true
    expect(comboMul(1)).toBe(1)
    expect(comboMul(COMBO_CAP)).toBe(1.5)
    for (let i = 1; i <= 20; i++) applyClick(save, i * 100, 0, 1, true, () => 1)
    expect(save.run.combo).toBe(20)
    expect(save.run.total).toBeGreaterThan(20 * BASE_PROD_SCALE)
    const before = save.run.total
    const milk = milkMult()
    applyClick(save, 2100, 0, 1, true, () => 1)
    expect(save.run.total - before).toBeCloseTo(1.5 * BASE_PROD_SCALE * milk)
  })

  it('raises combo when the same spot is hit again inside the window', () => {
    const save = emptySave(true)
    save.hasRun = true
    applyClick(save, 100, 0, 1, true, () => 1)
    applyClick(save, 200, 0, 1, true, () => 1)
    expect(save.run.combo).toBe(2)
    applyClick(save, 300, 0, 1, true, () => 1)
    expect(save.run.combo).toBe(3)
  })

  it('decays combo after 1.2 s without a hit', () => {
    const save = emptySave(true)
    save.hasRun = true
    applyClick(save, 100, 0, 1, true, () => 1)
    applyTick(save, 1400, 50, 0)
    expect(save.run.combo).toBe(0)
  })

  it('pays ten times on a seeded crit and stays quiet otherwise', () => {
    expect(rollCrit(() => 0.01)).toBe(true)
    expect(rollCrit(() => 0.2)).toBe(false)
    const save = emptySave(true)
    save.hasRun = true
    const hit = applyClick(save, 100, 0, 1, true, () => 0)
    expect(hit.crit).toBe(true)
    expect(hit.payMul).toBe(CRIT_MUL)
    expect(save.run.total).toBeCloseTo(CRIT_MUL * BASE_PROD_SCALE)
  })

  it('does not let a same spot clicker gain more from combo than a spread clicker', () => {
    const same = simulatePace(6, false, 20000, true)
    const spread = simulatePace(6, false, 20000, false)
    expect(same.lifetime).toBeLessThanOrEqual(spread.lifetime)
  })
})
