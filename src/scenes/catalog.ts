import { EARLY } from './early'
import { LATE } from './late'
import { MID } from './mid'
import { SPACE } from './space'
import type { SceneDef, SceneItem } from './types'

const ALL = [...EARLY, ...MID, ...LATE, ...SPACE]

export function sceneOf(level: number): SceneDef {
  return ALL[Math.max(0, Math.min(ALL.length - 1, level - 1))]
}

export function liveKind(item: SceneItem, destruction: number): string {
  if (destruction >= item.destroyAt) return item.dead
  return item.kind
}

export function sceneKinds(level: number): string[] {
  const set = new Set<string>()
  for (const it of sceneOf(level).items) {
    set.add(it.kind)
    set.add(it.dead)
  }
  return [...set]
}
