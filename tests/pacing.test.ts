import { describe, expect, it } from 'vitest'
import { applyClick, applyTick, buyUpgrade } from '../src/game/actions'
import { currentRate } from '../src/game/progression'
import { targetOf } from '../src/game/levels'
import { emptySave } from '../src/game/state'
import { UPGRADES, upgradeCost } from '../src/game/upgrades'

function bestBuy(save: ReturnType<typeof emptySave>): number {
  let best = -1
  let bestScore = -1
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.unlock > save.run.level) continue
    if (save.run.upgrades[i] >= 255) continue
    const cost = upgradeCost(u, save.run.upgrades[i])
    if (save.run.total < cost) continue
    const score = u.power / cost
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  }
  return best
}

function simulate(cps: number): number[] {
  const save = emptySave(true)
  save.hasRun = true
  let now = 0
  let clickAcc = 0
  let buyAcc = 0
  const times: number[] = []
  let levelStart = 0
  let lastLevel = 1
  while (now < 40 * 60 * 1000) {
    now += 50
    applyTick(save, now, 50, 0)
    clickAcc += 50
    while (clickAcc >= 1000 / cps) {
      clickAcc -= 1000 / cps
      applyClick(save, now, 0, 1, true)
    }
    buyAcc += 50
    if (buyAcc >= 500) {
      buyAcc = 0
      for (let n = 0; n < 8; n++) {
        const idx = bestBuy(save)
        if (idx < 0) break
        buyUpgrade(save, idx, now)
      }
    }
    if (save.run.level !== lastLevel) {
      times.push((now - levelStart) / 1000)
      levelStart = now
      lastLevel = save.run.level
    }
    if (save.run.level === 10 && currentRate(save.run, now) >= targetOf(10) && save.run.levelBakes >= 5) {
      times.push((now - levelStart) / 1000)
      break
    }
  }
  return times
}

describe('level pacing curve', () => {
  it('clears ten levels inside the playful timing window', () => {
    const times = simulate(3)
    expect(times.length).toBe(10)
    expect(times[0]).toBeGreaterThanOrEqual(25)
    expect(times[0]).toBeLessThanOrEqual(40)
    for (let i = 0; i < 10; i++) {
      expect(times[i], 'level ' + (i + 1)).toBeGreaterThanOrEqual(25)
      expect(times[i], 'level ' + (i + 1)).toBeLessThanOrEqual(90)
    }
  })
})
