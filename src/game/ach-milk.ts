import { countAch, type AchBits } from './achievements'

export const MILK_STEP = 0.00005

let milk = 1
let counted = 0

export function milkMult(): number {
  return milk
}

export function milkCount(): number {
  return counted
}

export function milkBonusPct(n = counted): number {
  return Math.round(n * MILK_STEP * 100000) / 1000
}

export function setMilkFromBits(bits: AchBits | number): void {
  counted = countAch(bits)
  milk = 1 + counted * MILK_STEP
}

export function resetMilk(): void {
  counted = 0
  milk = 1
}
