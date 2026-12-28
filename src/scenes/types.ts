import type { SpriteOpts } from '../art/catalog'

export type SceneItem = {
  kind: string
  x: number
  y: number
  s: number
  r: number
  destroyAt: number
  dead: string
  opts: SpriteOpts
}

export type SceneDef = {
  level: number
  bg: string
  items: SceneItem[]
}

export function item(
  kind: string,
  x: number,
  y: number,
  s = 1,
  r = 0,
  destroyAt = 2,
  dead = 'banhmi',
  opts: SpriteOpts = {}
): SceneItem {
  return { kind, x, y, s, r, destroyAt, dead, opts }
}
