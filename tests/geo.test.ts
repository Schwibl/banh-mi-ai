import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { MARKS } from '../src/engine/labels'
import { map1Bay, map1Peninsula, map1River } from '../src/game/map1'
import { MAP3_SPAWNS } from '../src/game/spawn-m3'
import { MAP4_SPAWNS } from '../src/game/spawn-m4'
import { bodyScale, L8_EARTH_SCALE, L8_JUPITER_SCALE } from '../src/engine/planet-scale'
import { K_EARTH, K_PLANET } from '../src/game/kinds'
import { map2Water } from '../src/game/water-mask'

describe('map geography', () => {
  it('opens the Han River into a bay and keeps Son Tra on land', () => {
    expect(map1Bay(3400, 200)).toBe(true)
    expect(map1River(3400, 200)).toBe(true)
    expect(map1Bay(6200, -200)).toBe(true)
    expect(map1River(6200, -200)).toBe(true)
    expect(map1Bay(6200, -1500)).toBe(true)
    expect(map1River(7800, -400)).toBe(true)
    expect(map1Bay(7800, 40)).toBe(true)
    expect(map1Peninsula(6400, 640)).toBe(true)
    expect(map1River(6400, 640)).toBe(false)
    expect(map1Peninsula(5600, 1600)).toBe(false)
    expect(map1River(5600, 1800)).toBe(false)
    const svg = readFileSync(join(process.cwd(), 'public/maps/map-1.svg'), 'utf8')
    expect(svg.includes('m1-danang-bay')).toBe(true)
    expect(svg.includes('m1-river-bridges')).toBe(true)
  })

  it('labels Hoang Sa and Truong Sa in Vietnamese on both languages', () => {
    const hoang = MARKS.find((mark) => mark.en === 'Quần đảo Hoàng Sa')
    const truong = MARKS.find((mark) => mark.en === 'Quần đảo Trường Sa')
    expect(hoang?.ru).toBe('Quần đảo Hoàng Sa')
    expect(truong?.ru).toBe('Quần đảo Trường Sa')
    expect(hoang?.x).toBeGreaterThan(810)
    expect(hoang?.x).toBeLessThan(850)
    expect(truong?.y).toBeGreaterThan(640)
    expect(truong?.y).toBeLessThan(676)
    expect(MARKS.find((mark) => mark.en === 'MONGOLIA')?.y).toBe(176)
    expect(MARKS.find((mark) => mark.en === 'KOREA')?.y).toBe(250)
    expect(MARKS.find((mark) => mark.en === 'MONGOLIA')!.y).toBeLessThan(MARKS.find((mark) => mark.en === 'KOREA')!.y)
    expect(map2Water(830, 560)).toBe(true)
    expect(map2Water(855, 640)).toBe(true)
    expect(MARKS.find((mark) => mark.en === 'Quần đảo Trường Sa')?.x).toBe(934)
    expect(MARKS.find((mark) => mark.en === 'Quần đảo Trường Sa')?.y).toBe(674)
    const svg = readFileSync(join(process.cwd(), 'public/maps/map-2.svg'), 'utf8')
    expect(svg.includes('m2-hoang-sa')).toBe(true)
    expect(svg.includes('m2-truong-sa')).toBe(true)
    expect(MARKS.some((mark) => mark.map === 2 && mark.en === 'CẦU RỒNG')).toBe(false)
    expect(MARKS.find((mark) => mark.en === 'EAST SEA')?.ru).toBe('ВОСТОЧНОЕ МОРЕ')
    expect(MARKS.find((mark) => mark.en === 'LAOS')?.y).toBe(518)
    expect(MARKS.find((mark) => mark.en === 'LAOS')?.x).toBe(628)
    expect(MARKS.find((mark) => mark.en === 'EAST SEA')?.x).toBeGreaterThan(920)
    expect(MARKS.find((mark) => mark.map === 3 && mark.en === 'JUPITER')?.y).toBeGreaterThan(800)
    expect(MARKS.find((mark) => mark.en === 'THAILAND')?.ru).toBe('ТАИЛАНД')
    expect(MARKS.find((mark) => mark.en === 'CAMBODIA')?.ru).toBe('КАМБОДЖА')
  })

  it('moves Saturn inward, Da Nang onto Vietnam, and the sun toward the core', () => {
    expect(MARKS.find((mark) => mark.map === 3 && mark.en === 'DA NANG')?.x).toBe(858)
    const map3 = Array.from(MAP3_SPAWNS as readonly number[])
    expect(map3.includes(1000)).toBe(true)
    expect(map3.includes(210)).toBe(true)
    expect(map3.includes(1335)).toBe(false)
    const svg = readFileSync(join(process.cwd(), 'public/maps/map-3.svg'), 'utf8')
    expect(svg.includes('translate(1000 210)')).toBe(true)
    expect(svg.includes('translate(960 700)')).toBe(true)
    expect(svg.includes('translate(640 700)')).toBe(false)
    expect(svg.includes('x="510" y="125"')).toBe(false)
    const sun = readFileSync(join(process.cwd(), 'public/maps/map-4.svg'), 'utf8')
    expect(sun.includes('translate(442 557)')).toBe(true)
    expect(Array.from(MAP4_SPAWNS as readonly number[]).includes(442)).toBe(true)
    const coreX = 790
    const coreY = 548
    const dist = Math.hypot(442 - coreX, 557 - coreY)
    expect(dist / 580).toBeGreaterThan(0.55)
    expect(dist / 580).toBeLessThan(0.65)
  })

  it('makes Jupiter larger than Earth on L8 only', () => {
    expect(bodyScale(7, K_EARTH, 820, 440)).toBe(1)
    expect(bodyScale(8, K_EARTH, 820, 440)).toBe(L8_EARTH_SCALE)
    expect(bodyScale(8, K_PLANET, 960, 700)).toBe(L8_JUPITER_SCALE)
    expect(205 * L8_EARTH_SCALE).toBeLessThan(50 * L8_JUPITER_SCALE)
    expect(Math.hypot(960 - 190, 700 - 480)).toBeGreaterThan(Math.hypot(820 - 190, 440 - 480))
    expect(Math.hypot(960 - 190, 700 - 480)).toBeGreaterThan(Math.hypot(425 - 190, 150 - 480))
    expect(Math.hypot(960 - 190, 700 - 480)).toBeLessThan(Math.hypot(1000 - 190, 210 - 480))
  })

  it('follows the drawn bay shore and keeps river and sea wet below the old cut', () => {
    expect(map1Bay(2780, 520)).toBe(true)
    expect(map1Bay(2780, 600)).toBe(false)
    expect(map1River(4410, 4500)).toBe(true)
    expect(map1River(7600, 4500)).toBe(true)
    expect(map1River(7540, 1800)).toBe(false)
    expect(map1River(7600, 1800)).toBe(true)
  })
})
