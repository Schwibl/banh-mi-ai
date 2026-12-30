import { describe, expect, it } from 'vitest'
import { paintLabels } from '../src/engine/labels'
import { coversIsland, islandShapes } from '../src/engine/label-island'
import { countryOf, inCountry } from '../src/engine/label-poly'
import { map2Water } from '../src/game/water-mask'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam, screenToWorld } from '../src/game/camera'

type Box = { text: string; x: number; y: number; hw: number; hh: number; scale: number }

function boxesFor(level: number, cssW: number, cssH: number, lang: 'en' | 'ru'): { boxes: Box[]; w: ReturnType<typeof createWorld> } {
  const w = createWorld(cssW <= 599, true)
  resetWorld(w, level)
  applyCam(w, level, 0, cssW, cssH)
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
    const frag = /^(CITY|MINH CITY|HO CHI|MINH|Quần đảo|Hoàng Sa|Trường Sa)$/
    const wrap = prev && Math.abs(prev.x - line.x) < 2 && Math.abs(line.y - prev.y) < 28 && frag.test(line.text) && frag.test(prev.text)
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
    boxes.push({ text: line.text, x: line.x, y: line.y, hw: turned ? hh : hw, hh: turned ? hw : hh, scale: line.scale })
  }
  return { boxes, w }
}

function hits(a: Box, b: Box, gap = 2): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw + gap && Math.abs(a.y - b.y) < a.hh + b.hh + gap
}

describe('L5 and L6 label spacing', () => {
  it('keeps every L5 and L6 label from overlapping', () => {
    const views = [[360, 800], [364, 426], [390, 844], [884, 541], [1044, 641], [1280, 720], [1440, 900], [1920, 1080]] as const
    for (const level of [5, 6]) {
      for (const [cssW, cssH] of views) {
        for (const lang of ['en', 'ru'] as const) {
          const { boxes } = boxesFor(level, cssW, cssH, lang)
          expect(boxes.length, lang + ' L' + level + ' ' + cssW).toBeGreaterThan(3)
          for (const box of boxes) {
            expect(box.scale, lang + ' L' + level + ' ' + cssW + ' ' + box.text).toBe(1)
            expect(box.x - box.hw, lang + ' L' + level + ' ' + cssW + ' ' + box.text + ' left').toBeGreaterThanOrEqual(-0.5)
            expect(box.x + box.hw, lang + ' L' + level + ' ' + cssW + ' ' + box.text + ' right').toBeLessThanOrEqual(cssW + 0.5)
          }
          for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
              expect(hits(boxes[i], boxes[j]), lang + ' L' + level + ' ' + cssW + ' ' + boxes[i].text + ' / ' + boxes[j].text).toBe(false)
            }
          }
        }
      }
    }
  })

  it('keeps Laos clear of Hanoi and the sea label clear of Hoang Sa', () => {
    for (const [cssW, cssH] of [[390, 844], [1280, 720], [1440, 900]] as const) {
      for (const lang of ['en', 'ru'] as const) {
        const { boxes } = boxesFor(6, cssW, cssH, lang)
        const laos = boxes.find((box) => box.text === 'LAOS' || box.text === 'ЛАОС')
        const hanoi = boxes.find((box) => box.text === 'HANOI' || box.text === 'ХАНОЙ')
        const sea = boxes.find((box) => box.text === 'EAST SEA' || box.text.includes('ВОСТОЧНОЕ') || box.text.includes('МОРЕ'))
        const hoang = boxes.find((box) => box.text.includes('Hoàng'))
        expect(laos && hanoi, lang + ' ' + cssW + ' laos hanoi').toBeTruthy()
        expect(Math.hypot(laos!.x - hanoi!.x, laos!.y - hanoi!.y), lang + ' ' + cssW + ' gap').toBeGreaterThan(laos!.hw + hanoi!.hw + 8)
        if (sea && hoang) expect(hits(sea, hoang, 8), lang + ' ' + cssW + ' sea').toBe(false)
        if (sea && hanoi) expect(hits(sea, hanoi, 10), lang + ' ' + cssW + ' hanoi sea').toBe(false)
      }
    }
  })

  it('keeps island labels off island shapes and city labels on land', () => {
    const views = [[360, 800], [364, 426], [390, 844], [884, 541], [1044, 641], [1280, 720], [1440, 900], [1920, 1080]] as const
    for (const [cssW, cssH] of views) {
      for (const lang of ['en', 'ru'] as const) {
        const { boxes, w } = boxesFor(6, cssW, cssH, lang)
        for (const box of boxes) {
          if (!box.text.includes('Hoàng') && !box.text.includes('Trường') && !box.text.includes('Quần')) continue
          expect(coversIsland(box, islandShapes(box.text), w, cssW, cssH), lang + ' ' + cssW + ' ' + box.text).toBe(false)
        }
        for (const name of ['DA NANG', 'ДАНАНГ', 'HO CHI MINH CITY', 'HO CHI MINH', 'ХОШИМИН', 'CAMBODIA', 'КАМБОДЖА']) {
          const box = boxes.find((row) => row.text === name || row.text.startsWith(name))
          if (!box) continue
          const world = screenToWorld(w, box.x, box.y, cssW, cssH)
          const land = inCountry(countryOf(box.text) || 'vietnam', world.x, world.y)
          const sea = (box.text === 'DA NANG' || box.text === 'ДАНАНГ' || box.text === 'ХОШИМИН' || box.text.startsWith('HO CHI')) && map2Water(world.x, world.y)
          expect(land || sea, lang + ' ' + cssW + ' ' + box.text).toBe(true)
        }
      }
    }
  })

  it('keeps phone southern labels apart and Laos on Laos', () => {
    const { boxes, w } = boxesFor(6, 390, 844, 'en')
    const danang = boxes.find((box) => box.text === 'DA NANG')
    const cambodia = boxes.find((box) => box.text === 'CAMBODIA')
    const city = boxes.find((box) => box.text.includes('HO CHI MINH'))
    expect(danang && cambodia && city).toBeTruthy()
    expect(hits(danang!, cambodia!)).toBe(false)
    expect(hits(danang!, city!)).toBe(false)
    expect(hits(cambodia!, city!)).toBe(false)
    const laos = boxes.find((box) => box.text === 'LAOS')
    expect(laos).toBeTruthy()
    const world = screenToWorld(w, laos!.x, laos!.y, 390, 844)
    expect(inCountry('laos', world.x, world.y)).toBe(true)
  })
})
