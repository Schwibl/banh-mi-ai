import { countAch, type AchBits } from './achievements'

export const MILK_STEP = 0.01
export const BASE_PROD_SCALE = 0.885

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
