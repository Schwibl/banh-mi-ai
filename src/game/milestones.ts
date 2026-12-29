export const MILESTONES = [10, 25, 50, 100] as const

export function milestoneMult(owned: number): number {
  let m = 1
  for (let i = 0; i < MILESTONES.length; i++) {
    if (owned >= MILESTONES[i]) m *= 2
  }
  return m
}

export function nextMilestone(owned: number): number {
  for (let i = 0; i < MILESTONES.length; i++) {
    if (owned < MILESTONES[i]) return MILESTONES[i]
  }
  return 0
}

export function crossedMilestone(before: number, after: number): number {
  for (let i = 0; i < MILESTONES.length; i++) {
    const m = MILESTONES[i]
    if (before < m && after >= m) return m
  }
  return 0
}
