import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { MARKS } from '../src/engine/labels'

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
})
