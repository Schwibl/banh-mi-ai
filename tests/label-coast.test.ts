import { describe, expect, it } from 'vitest'
import { paintLabels } from '../src/engine/labels'
import { inCountry } from '../src/engine/label-poly'
import { map2Water } from '../src/game/water-mask'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam, screenToWorld } from '../src/game/camera'

function coastAt(y: number): number {
  for (let x = 748; x < 900; x += 1) {
    if (!inCountry('vietnam', x, y) && map2Water(x, y)) return x
  }
  return 764
}

function philAt(y: number): number {
  for (let x = 860; x < 1100; x += 1) {
    if (inCountry('philippines', x, y)) return x
  }
  return 924
}

function labelsFor(level: number, cssW: number, cssH: number, lang: 'en' | 'ru'): { text: string; x: number; y: number }[] {
  const w = createWorld(cssW <= 599, true)
  resetWorld(w, level)
  applyCam(w, level, 0, cssW, cssH)
  const lines: { text: string; x: number; y: number }[] = []
  const ctx = {
    font: '', textAlign: '', textBaseline: '', lineWidth: 0, strokeStyle: '', fillStyle: '',
    save() {}, restore() {},
    measureText(text: string) { return { width: text.length * (cssW <= 599 ? 7.2 : 9) } },
    strokeText() {},
    fillText(text: string, x: number, y: number) { lines.push({ text, x, y }) }
  } as unknown as CanvasRenderingContext2D
  paintLabels(ctx, w, cssW, cssH, lang)
  return lines
}

describe('L6 city coast caps', () => {
  it('keeps Da Nang within 0.15 of the coast to Philippines gap', () => {
    const views = [[360, 800], [390, 844], [1280, 720], [1440, 900]] as const
    const coast = coastAt(570)
    const gap = philAt(570) - coast
    for (const level of [5, 6]) {
      for (const [cssW, cssH] of views) {
        for (const lang of ['en', 'ru'] as const) {
          const w = createWorld(cssW <= 599, true)
          resetWorld(w, level)
          applyCam(w, level, 0, cssW, cssH)
          const lines = labelsFor(level, cssW, cssH, lang)
          const name = lang === 'en' ? 'DA NANG' : 'ДАНАНГ'
          const row = lines.find((line) => line.text === name)
          expect(row, lang + ' L' + level + ' ' + cssW).toBeTruthy()
          const mid = screenToWorld(w, row!.x, row!.y, cssW, cssH)
          const dist = Math.hypot(mid.x - coast, mid.y - 570)
          expect(dist / gap, lang + ' L' + level + ' ' + cssW + ' danang').toBeLessThanOrEqual(0.15)
        }
      }
    }
  })

  it('keeps Ho Chi Minh City on southern Vietnam or just off its south east coast', () => {
    const views = [[360, 800], [342, 400], [390, 844], [364, 426], [1280, 720], [884, 461], [1440, 900], [1044, 641]] as const
    for (const [cssW, cssH] of views) {
      for (const lang of ['en', 'ru'] as const) {
        const w = createWorld(cssW <= 599, true)
        resetWorld(w, 6)
        applyCam(w, 6, 0, cssW, cssH)
        const lines = labelsFor(6, cssW, cssH, lang)
        const row = lines.find((line) => line.text === (lang === 'en' ? 'HO CHI' : 'ХОШИМИН') || line.text === 'HO CHI MINH CITY')
        const next = lines.find((line) => line.text === 'MINH CITY' || line.text === 'CITY')
        expect(row, lang + ' ' + cssW).toBeTruthy()
        const mid = screenToWorld(w, row!.x, next ? (row!.y + next.y) / 2 : row!.y, cssW, cssH)
        expect(mid.x, lang + ' ' + cssW + ' gulf').toBeGreaterThanOrEqual(700)
        expect(mid.y, lang + ' ' + cssW + ' south').toBeGreaterThanOrEqual(600)
        expect(mid.y, lang + ' ' + cssW + ' malay').toBeLessThanOrEqual(672)
        expect(inCountry('thailand', mid.x, mid.y), lang + ' ' + cssW + ' thailand').toBe(false)
        let coast = 734
        for (let x = 700; x < 820; x += 1) if (!inCountry('vietnam', x, mid.y) && map2Water(x, mid.y)) { coast = x; break }
        const gap = philAt(Math.round(mid.y)) - coast
        const near = inCountry('vietnam', mid.x, mid.y) || Math.hypot(mid.x - coast, 0) <= gap * 0.15 + 2
        expect(near, lang + ' ' + cssW + ' hcmc').toBe(true)
        expect(mid.x, lang + ' ' + cssW + ' east').toBeLessThanOrEqual(coast + gap * 0.15 + 2)
      }
    }
  })
})
