import { wrapSvg } from './face'
import { banhmi, bread, cilantro, crater, crumb } from './food'
import { board, bowl, jar, knife, stand, stove } from './kitchen'
import { person, robot, victim } from './people'
import { bike, bus, car, flower, house, plant, scooter, stool, tank, tree } from './street'
import { city, cloud, earth, plane, planet, rocket, satellite, ship, sparkle, star, sun, ufo } from './space'

export type SpriteOpts = {
  color?: string
  dark?: string
  happy?: boolean
  carrots?: boolean
  ring?: boolean
  rot?: number
  toast?: number
}

const VIEW: Record<string, string> = {
  bread: '-140 -80 280 160',
  banhmi: '-150 -90 300 180',
  cilantro: '-60 -60 120 120',
  crumb: '-24 -20 48 40',
  crater: '-70 -40 140 80',
  jar: '-60 -70 120 140',
  board: '-220 -170 460 340',
  bowl: '-70 -70 140 140',
  knife: '-40 -120 80 230',
  stove: '-110 -100 220 200',
  stand: '-120 -90 240 180',
  person: '-80 -90 160 190',
  victim: '-140 -90 280 180',
  robot: '-110 -100 220 190',
  stool: '-50 -50 100 100',
  plant: '-70 -80 140 150',
  tree: '-110 -110 220 210',
  flower: '-40 -40 80 80',
  car: '-70 -100 140 200',
  scooter: '-55 -80 110 160',
  house: '-120 -110 240 220',
  tank: '-80 -110 160 200',
  bus: '-110 -50 220 110',
  bike: '-55 -40 110 80',
  star: '-55 -55 110 110',
  sparkle: '-30 -30 60 60',
  cloud: '-120 -70 240 120',
  sun: '-130 -130 260 260',
  planet: '-150 -90 300 180',
  satellite: '-130 -50 260 100',
  rocket: '-70 -100 140 220',
  city: '-80 -80 160 150',
  earth: '-250 -250 500 500',
  ufo: '-120 -90 240 170',
  ship: '-90 -50 180 100',
  plane: '-90 -55 180 110'
}

export const RADIUS: Record<string, number> = {
  bread: 110, banhmi: 120, cilantro: 40, crumb: 16, crater: 50, jar: 48, board: 180, bowl: 54,
  knife: 40, stove: 85, stand: 95, person: 50, victim: 100, robot: 70, stool: 36, plant: 50,
  tree: 70, flower: 24, car: 55, scooter: 36, house: 100, tank: 60, bus: 80, bike: 36,
  star: 42, sparkle: 18, cloud: 70, sun: 90, planet: 80, satellite: 90, rocket: 40, city: 60,
  earth: 220, ufo: 90, ship: 70, plane: 60
}

export function spriteInner(kind: string, o: SpriteOpts = {}): string {
  const rot = o.rot ?? 0
  switch (kind) {
    case 'bread': return bread(!!o.happy, o.color, rot)
    case 'banhmi': return banhmi(o.happy !== false, rot)
    case 'cilantro': return cilantro(rot)
    case 'crumb': return crumb(rot)
    case 'crater': return crater()
    case 'jar': return jar(rot)
    case 'board': return board(rot)
    case 'bowl': return bowl(o.color, !!o.carrots, rot)
    case 'knife': return knife(rot)
    case 'stove': return stove(rot)
    case 'stand': return stand(rot)
    case 'person': return person(o.color, '#FFE0BE', '#805B43', !!o.happy, rot)
    case 'victim': return victim(o.color, '#FFE0BE', rot)
    case 'robot': return robot(rot)
    case 'stool': return stool(o.color, rot)
    case 'plant': return plant(rot)
    case 'tree': return tree(o.color, rot)
    case 'flower': return flower(o.color, rot)
    case 'car': return car(o.color, !!o.happy, rot)
    case 'scooter': return scooter(o.color, rot)
    case 'house': return house(o.color, o.dark, !!o.happy, rot)
    case 'tank': return tank(o.color, rot)
    case 'bus': return bus(o.color, rot)
    case 'bike': return bike(o.color, rot)
    case 'star': return star(o.color, !!o.happy, rot)
    case 'sparkle': return sparkle(o.color, rot)
    case 'cloud': return cloud(rot)
    case 'sun': return sun(rot)
    case 'planet': return planet(o.color, !!o.ring, !!o.happy, rot)
    case 'satellite': return satellite(rot)
    case 'rocket': return rocket(rot)
    case 'city': return city(rot)
    case 'earth': return earth(rot, o.toast ?? 0)
    case 'ufo': return ufo(rot)
    case 'ship': return ship(rot)
    case 'plane': return plane(rot)
    default: return bread(true, o.color, rot)
  }
}

export function spriteSvg(kind: string, o: SpriteOpts = {}): string {
  return wrapSvg(spriteInner(kind, o), VIEW[kind] ?? '-80 -80 160 160')
}

export function iconSvg(kind: string): string {
  return spriteSvg(kind, { happy: true })
}

export function viewOf(kind: string): string {
  return VIEW[kind] ?? '-80 -80 160 160'
}
