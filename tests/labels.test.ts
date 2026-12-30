import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { MARKS, paintLabels } from '../src/engine/labels'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam, screenToWorld } from '../src/game/camera'

const DASH = /[\u002D\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/

describe('map labels', () => {
  it('gives every canvas map label an English and Russian string', () => {
    const maps = new Set<number>()
    for (const mark of MARKS) {
      maps.add(mark.map)
      expect(mark.en.length).toBeGreaterThan(0)
      expect(mark.ru.length).toBeGreaterThan(0)
      expect(DASH.test(mark.ru), mark.ru).toBe(false)
    }
    expect([...maps].sort()).toEqual([1, 2, 3, 4])
    const core = MARKS.find((mark) => mark.en === 'GALACTIC CORE')
    const coalition = MARKS.find((mark) => mark.en === 'FINAL COSMIC COALITION')
    const system = MARKS.find((mark) => mark.en === 'OUR SOLAR SYSTEM')
    expect(core?.ru).toBe('ЦЕНТР ГАЛАКТИКИ')
    expect(coalition?.ru).toBe('ФИНАЛЬНЫЙ КОСМИЧЕСКИЙ СОЮЗ')
    expect(system?.ru).toBe('НАША СОЛНЕЧНАЯ СИСТЕМА')
  })

  it('hides baked place names in the map art so canvas labels can switch language', () => {
    for (const id of [1, 2, 3, 4]) {
      const svg = readFileSync(join(process.cwd(), 'public/maps/map-' + id + '.svg'), 'utf8')
      const texts = svg.match(/<text\b[^>]*>[^<]+<\/text>/g) ?? []
      for (const text of texts) {
        if (!/HAN RIVER|DRAGON BRIDGE|MY KHE|CHINA|INDIA|MONGOLIA|JAPAN|KOREA|PHILIPPINES|OCEAN|LAOS|HANOI|HO CHI MINH|DA NANG|CẦU RỒNG|SUN|MERCURY|VENUS|MARS|JUPITER|SATURN|URANUS|NEPTUNE|EARTH|MOON|GALACTIC CORE|COSMIC COALITION|SOLAR SYSTEM|MAP 1 BLOCK/.test(text)) continue
        expect(text.includes('opacity="0"'), text).toBe(true)
      }
    }
  })

  it('hides empty label pills left behind by the baked map names', () => {
    const pills = [
      ['map-2.svg', 'x="507" y="523"'],
      ['map-3.svg', 'x="783" y="659.5"'],
      ['map-4.svg', 'x="683" y="534"']
    ] as const
    for (const [file, mark] of pills) {
      const svg = readFileSync(join(process.cwd(), 'public/maps', file), 'utf8')
      const at = svg.indexOf(mark)
      expect(at, file + ' ' + mark).toBeGreaterThan(0)
      expect(svg.slice(at, at + 240).includes('opacity="0"'), file).toBe(true)
    }
  })

  it('keeps Hoang Sa and Truong Sa labels beside their island clusters', () => {
    const views = [[360, 800], [390, 844], [1280, 720], [1440, 900], [1920, 1080]] as const
    const clusters = [
      { text: 'Quần đảo Hoàng Sa', x: 828, y: 560 },
      { text: 'Quần đảo Trường Sa', x: 854, y: 642 }
    ]
    for (const [cssW, cssH] of views) {
      for (const lang of ['en', 'ru'] as const) {
        const w = createWorld(cssW <= 599, true)
        resetWorld(w, 6)
        applyCam(w, 6, 0, cssW, cssH)
        const drawn: { text: string; x: number; y: number }[] = []
        const ctx = {
          font: '',
          textAlign: '',
          textBaseline: '',
          lineWidth: 0,
          strokeStyle: '',
          fillStyle: '',
          save() {},
          restore() {},
          translate() {},
          scale() {},
          rotate() {},
          measureText(text: string) {
            return { width: text.length * (cssW <= 599 ? 7.2 : 9) }
          },
          strokeText() {},
          fillText(text: string, x: number, y: number) {
            drawn.push({ text, x, y })
          }
        } as unknown as CanvasRenderingContext2D
        paintLabels(ctx, w, cssW, cssH, lang)
        for (const cluster of clusters) {
          const key = cluster.text.includes('Hoàng') ? 'Hoàng' : 'Trường'
          const named = drawn.filter((row) => row.text === cluster.text || row.text.includes(key))
          const mine = drawn.filter((row) => named.includes(row) || (row.text === 'Quần đảo' && named.some((other) => Math.abs(other.x - row.x) < 2 && Math.abs(other.y - row.y) < 24)))
          expect(mine.length, lang + ' ' + cssW + ' ' + cluster.text).toBeGreaterThan(0)
          const x = mine.reduce((sum, row) => sum + row.x, 0) / mine.length
          const y = mine.reduce((sum, row) => sum + row.y, 0) / mine.length
          const world = screenToWorld(w, x, y, cssW, cssH)
          expect(Math.hypot(world.x - cluster.x, world.y - cluster.y), lang + ' ' + cssW + ' ' + cluster.text).toBeLessThan(40)
        }
        if (cssW <= 1280) {
          expect(drawn.some((row) => row.text === 'Quần đảo'), lang + ' ' + cssW + ' wrap').toBe(true)
          expect(drawn.some((row) => row.text === 'Hoàng Sa'), lang + ' ' + cssW + ' hoang').toBe(true)
          expect(drawn.some((row) => row.text === 'Trường Sa'), lang + ' ' + cssW + ' truong').toBe(true)
        }
      }
    }
  })
})
