import { describe, expect, it } from 'vitest'
import { paintLabels } from '../src/engine/labels'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam } from '../src/game/camera'

describe('L5 and L6 label view', () => {
  it('keeps every label horizontal, full size, and inside the viewport', () => {
    const views = [[360, 800], [364, 426], [390, 844], [884, 541], [1044, 641], [1280, 720], [1440, 900]] as const
    for (const level of [5, 6]) {
      for (const [cssW, cssH] of views) {
        for (const lang of ['en', 'ru'] as const) {
          const w = createWorld(cssW <= 599, true)
          resetWorld(w, level)
          applyCam(w, level, 0, cssW, cssH)
          const drawn: { text: string; x: number; y: number; width: number; rot: number; scale: number; font: string }[] = []
          let rot = 0
          let scale = 1
          const stack: { rot: number; scale: number }[] = []
          const ctx = {
            font: '', textAlign: '', textBaseline: '', lineWidth: 0, strokeStyle: '', fillStyle: '',
            save() { stack.push({ rot, scale }) },
            restore() { const prev = stack.pop(); rot = prev?.rot ?? 0; scale = prev?.scale ?? 1 },
            translate() {},
            rotate(a: number) { rot += a },
            scale(x: number) { scale *= x },
            measureText(text: string) { return { width: text.length * (cssW <= 599 ? 7.2 : 9) } },
            strokeText() {},
            fillText(text: string, x: number, y: number) { drawn.push({ text, x, y, width: text.length * (cssW <= 599 ? 7.2 : 9), rot, scale, font: ctx.font }) }
          } as unknown as CanvasRenderingContext2D
          paintLabels(ctx, w, cssW, cssH, lang)
          const floor = cssW <= 599 ? 9 : 10
          const size = cssW <= 599 ? 12 : 15
          expect(drawn.length, lang + ' L' + level + ' ' + cssW).toBeGreaterThan(3)
          for (const row of drawn) {
            const px = Number((row.font.match(/(\d+)px/) || [])[1] || 0) * row.scale
            expect(px, lang + ' L' + level + ' ' + cssW + ' ' + row.text + ' size').toBeGreaterThanOrEqual(floor)
            expect(px, lang + ' L' + level + ' ' + cssW + ' ' + row.text + ' font').toBe(size)
            expect(Math.abs(row.rot), lang + ' L' + level + ' ' + cssW + ' ' + row.text + ' turn').toBeLessThan(0.01)
            const hw = row.width / 2 + 8
            const hh = (cssW <= 599 ? 13 : 16) / 2 + 2
            expect(row.x - hw, lang + ' L' + level + ' ' + cssW + ' ' + row.text + ' left').toBeGreaterThanOrEqual(0)
            expect(row.x + hw, lang + ' L' + level + ' ' + cssW + ' ' + row.text + ' right').toBeLessThanOrEqual(cssW)
            expect(row.y - hh, lang + ' L' + level + ' ' + cssW + ' ' + row.text + ' top').toBeGreaterThanOrEqual(0)
            expect(row.y + hh, lang + ' L' + level + ' ' + cssW + ' ' + row.text + ' bottom').toBeLessThanOrEqual(cssH)
          }
        }
      }
    }
  })
})
