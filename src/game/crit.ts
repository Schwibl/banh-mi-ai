export const CRIT_CHANCE = 0.05
export const CRIT_MUL = 10

let forceCrit = false

export function armCrit(): void {
  forceCrit = true
}

export function rollCrit(rand: () => number = Math.random): boolean {
  if (forceCrit) {
    forceCrit = false
    return true
  }
  return rand() < CRIT_CHANCE
}
