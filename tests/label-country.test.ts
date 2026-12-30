import { describe, expect, it } from 'vitest'
import { paintLabels } from '../src/engine/labels'
import { countryOf, inCountry } from '../src/engine/label-poly'
import { map2Water } from '../src/game/water-mask'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam, screenToWorld } from '../src/game/camera'

type Box = { text: string; x: number; y: number; hw: number; hh: number; scale: number; rot: number }

function boxesFor(cssW: number, cssH: number, lang: 'en' | 'ru'): { boxes: Box[]; w: ReturnType<typeof createWorld> } {
  const w = createWorld(cssW <= 599, true)
  resetWorld(w, 6)
  applyCam(w, 6, 0, cssW, cssH)
  const lines: { text: string; x: number; y: number; width: number; scale: number; rot: number }[] = []
  let scale = 1
  let rot = 0
  const stack: { scale: number; rot: number }[] = []
  const ctx = {
    font: '', textAlign: '', textBaseline: '', lineWidth: 0, strokeStyle: '', fillStyle: '',
    save() { stack.push({ scale, rot }) }, restore() { const prev = stack.pop(); scale = prev?.scale ?? 1; rot = prev?.rot ?? 0 }, translate() {},
    rotate(a: number) { rot += a },
    scale(x: number) { scale *= x },
    measureText(text: string) { return { width: text.length * (cssW <= 599 ? 7.2 : 9) } },
    strokeText() {},
    fillText(text: string, x: number, y: number) { lines.push({ text, x, y, width: text.length * (cssW <= 599 ? 7.2 : 9), scale, rot }) }
  } as unknown as CanvasRenderingContext2D
  paintLabels(ctx, w, cssW, cssH, lang)
  const boxes: Box[] = []
  for (const line of lines) {
    const prev = boxes[boxes.length - 1]
    const frag = /^(CITY|MINH CITY|HO CHI|MINH|Quần đảo|Hoàng Sa|Trường Sa|МОРЕ|ОКЕАН)$/
    const wrap = prev && Math.abs(prev.x - line.x) < 2 && Math.abs(line.y - prev.y) < 28 && (frag.test(line.text) || frag.test(prev.text))
    if (wrap) {
      prev.text += ' ' + line.text
      prev.hw = Math.max(prev.hw, (line.width / 2 + 8) * line.scale)
      prev.hh += ((cssW <= 599 ? 13 : 16) / 2) * line.scale
      prev.y = (prev.y + line.y) / 2
      continue
    }
    const hw = (line.width / 2 + 8) * line.scale
    const hh = ((cssW <= 599 ? 13 : 16) / 2 + 2) * line.scale
    const turned = Math.abs(line.rot) > 0.2
    boxes.push({ text: line.text, x: line.x, y: line.y, hw: turned ? hh : hw, hh: turned ? hw : hh, scale: line.scale, rot: line.rot })
  }
  return { boxes, w }
}

function share(box: Box, w: ReturnType<typeof createWorld>, cssW: number, cssH: number, ok: (x: number, y: number) => boolean): number {
  let hit = 0
  let total = 0
  for (let iy = -1; iy <= 1; iy++) {
    for (let ix = -2; ix <= 2; ix++) {
      const p = screenToWorld(w, box.x + ix * box.hw * 0.4, box.y + iy * box.hh * 0.45, cssW, cssH)
      total++
      if (ok(p.x, p.y)) hit++
    }
  }
  return hit / total
}

describe('L6 country and city labels', () => {
  it('keeps country and city labels inside their own polygons', () => {
    const views = [[360, 800], [342, 400], [364, 426], [390, 844], [884, 461], [884, 541], [1044, 641], [1280, 720], [1440, 900], [1920, 1080]] as const
    for (const [cssW, cssH] of views) {
      for (const lang of ['en', 'ru'] as const) {
        const { boxes, w } = boxesFor(cssW, cssH, lang)
        for (const box of boxes) {
          expect(box.scale === 1 || box.text.startsWith('HO CHI') || box.text === 'ХОШИМИН' || box.text === 'MINH CITY', lang + ' ' + cssW + ' ' + box.text + ' size').toBe(true)
          expect(Math.abs(box.rot), lang + ' ' + cssW + ' ' + box.text + ' turn').toBeLessThan(0.01)
          expect(box.x - box.hw, lang + ' ' + cssW + ' ' + box.text + ' left').toBeGreaterThanOrEqual(0)
          expect(box.y - box.hh, lang + ' ' + cssW + ' ' + box.text + ' top').toBeGreaterThanOrEqual(0)
          expect(box.x + box.hw, lang + ' ' + cssW + ' ' + box.text + ' right').toBeLessThanOrEqual(cssW)
          expect(box.y + box.hh, lang + ' ' + cssW + ' ' + box.text + ' bottom').toBeLessThanOrEqual(cssH)
          const country = countryOf(box.text)
          if (!country) continue
          const mid = screenToWorld(w, box.x, box.y, cssW, cssH)
          const city = box.text === 'DA NANG' || box.text === 'ДАНАНГ' || box.text === 'ХОШИМИН' || box.text.startsWith('HO CHI')
          if (city && !inCountry(country, mid.x, mid.y)) {
            expect(map2Water(mid.x, mid.y), lang + ' ' + cssW + ' ' + box.text + ' offshore').toBe(true)
            continue
          }
          expect(inCountry(country, mid.x, mid.y), lang + ' ' + cssW + ' ' + box.text + ' anchor').toBe(true)
        }
        const need = lang === 'en' ? ['LAOS', 'DA NANG', 'HO CHI MINH CITY', 'KOREA', 'MONGOLIA'] : ['ЛАОС', 'ДАНАНГ', 'ХОШИМИН', 'КОРЕЯ', 'МОНГОЛИЯ']
        for (const name of need) {
          const shown = boxes.some((box) => box.text === name || box.text.startsWith(name.split(' ')[0]))
          if ((name === 'MONGOLIA' || name === 'МОНГОЛИЯ') && !shown) continue
          if ((name === 'KOREA' || name === 'КОРЕЯ') && cssW <= 599) continue
          expect(shown, lang + ' ' + cssW + ' ' + name).toBe(true)
        }
        if (cssW === 884 && cssH <= 461) {
          expect(boxes.some((box) => box.text === 'MONGOLIA' || box.text === 'МОНГОЛИЯ'), lang + ' ' + cssW + ' mongolia hide').toBe(false)
        }
      }
    }
  })

  it('keeps Truong Sa in open water beside the cluster and off the Philippines', () => {
    const views = [[360, 800], [364, 426], [390, 844], [884, 541], [1044, 641], [1280, 720], [1440, 900], [1920, 1080]] as const
    for (const [cssW, cssH] of views) {
      for (const lang of ['en', 'ru'] as const) {
        const { boxes, w } = boxesFor(cssW, cssH, lang)
        const label = boxes.find((box) => box.text.includes('Trường'))
        expect(label, lang + ' ' + cssW).toBeTruthy()
        const mid = screenToWorld(w, label!.x, label!.y, cssW, cssH)
        expect(Math.hypot(mid.x - 854, mid.y - 642), lang + ' ' + cssW + ' near').toBeLessThan(48)
        expect(map2Water(mid.x, mid.y), lang + ' ' + cssW + ' water').toBe(true)
        expect(share(label!, w, cssW, cssH, (x, y) => !inCountry('philippines', x, y)), lang + ' ' + cssW + ' phil').toBe(1)
      }
    }
  })
})
