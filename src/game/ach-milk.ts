import { countAch, type AchBits } from './achievements'
import { ACH_MILK_STEP, BASE_PROD_SCALE } from './prod-tune'

export const MILK_STEP = ACH_MILK_STEP

let milk = 1
let counted = 0

export function milkMult(): number {
  return milk
}

export function prodBoost(): number {
  return milk * BASE_PROD_SCALE
}

export function milkCount(): number {
  return counted
}

export function milkBonusPct(n = counted): number {
  return n * MILK_STEP * 100
}

export function setMilkFromBits(bits: AchBits | number): void {
  counted = countAch(bits)
  milk = 1 + counted * MILK_STEP
}

export function resetMilk(): void {
  counted = 0
  milk = 1
}
