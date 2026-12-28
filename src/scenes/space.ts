import { item, type SceneDef } from './types'

export const SPACE: SceneDef[] = [
  {
    level: 16,
    bg: 'moons',
    items: [
      item('planet', 280, 280, 1.1, 0, 0.4, 'bread', { color: '#C9E8F2', happy: true }),
      item('planet', 700, 240, 1.3, 0, 0.5, 'bread', { color: '#F5C5CE', ring: true }),
      item('planet', 1040, 360, 0.8, 0, 0.65, 'bread', { color: '#CDB9EB', happy: true }),
      item('rocket', 180, 500, 0.7, 25, 0.35, 'bread'),
      item('satellite', 520, 520, 0.7, 0, 0.45, 'bread'),
      item('star', 900, 140, 0.6, 0, 0.3, 'bread', { happy: true }),
      item('ufo', 400, 140, 0.6, 0, 0.55, 'bread'),
      item('banhmi', 860, 540, 0.55, 8, 0.25, 'banhmi')
    ]
  },
  {
    level: 17,
    bg: 'system',
    items: [
      item('sun', 600, 340, 1.15, 0, 0.95, 'bread'),
      item('planet', 280, 220, 0.55, 0, 0.3, 'bread', { color: '#F8CDAE', happy: true }),
      item('planet', 400, 480, 0.6, 0, 0.4, 'bread', { color: '#C9E8F2' }),
      item('planet', 820, 200, 0.7, 0, 0.5, 'bread', { color: '#BDE5A8', happy: true }),
      item('planet', 980, 460, 0.85, 0, 0.6, 'bread', { color: '#F5C5CE', ring: true }),
      item('planet', 180, 400, 0.45, 0, 0.35, 'bread', { color: '#CDB9EB' }),
      item('star', 1100, 140, 0.5, 0, 0.45, 'bread', { happy: true }),
      item('rocket', 140, 160, 0.55, 20, 0.55, 'bread')
    ]
  },
  {
    level: 18,
    bg: 'stars',
    items: [
      item('star', 160, 140, 0.8, 0, 0.25, 'bread', { happy: true }),
      item('star', 360, 200, 0.7, 0, 0.35, 'bread'),
      item('star', 580, 120, 0.85, 0, 0.45, 'bread', { happy: true }),
      item('star', 820, 180, 0.75, 0, 0.55, 'bread'),
      item('star', 1060, 140, 0.8, 0, 0.65, 'bread', { happy: true }),
      item('ufo', 300, 420, 0.8, 0, 0.4, 'bread'),
      item('ufo', 780, 460, 0.75, 10, 0.5, 'bread'),
      item('planet', 540, 400, 0.7, 0, 0.6, 'bread', { color: '#CDB9EB', ring: true }),
      item('banhmi', 980, 520, 0.55, 12, 0.3, 'banhmi'),
      item('sparkle', 200, 560, 1.2, 0, 0.35, 'crumb')
    ]
  },
  {
    level: 19,
    bg: 'arm',
    items: [
      item('star', 200, 180, 0.7, 0, 0.25, 'bread', { happy: true }),
      item('star', 420, 140, 0.65, 0, 0.35, 'bread'),
      item('star', 700, 180, 0.75, 0, 0.45, 'bread', { happy: true }),
      item('star', 980, 220, 0.7, 0, 0.55, 'bread'),
      item('bread', 300, 360, 0.6, -12, 0.3, 'bread', { happy: true }),
      item('banhmi', 560, 340, 0.55, 10, 0.4, 'banhmi'),
      item('bread', 840, 380, 0.62, 8, 0.5, 'bread', { happy: true }),
      item('planet', 180, 540, 0.55, 0, 0.6, 'bread', { color: '#F5C5CE' }),
      item('planet', 1040, 520, 0.6, 0, 0.7, 'bread', { color: '#B9DDF0', ring: true }),
      item('sun', 600, 540, 0.55, 0, 0.8, 'bread')
    ]
  },
  {
    level: 20,
    bg: 'galaxy',
    items: [
      item('sun', 600, 350, 1.05, 0, 0.96, 'bread'),
      item('bread', 390, 270, 0.62, -20, 0.2, 'bread', { happy: true }),
      item('banhmi', 300, 135, 0.68, -15, 0.25, 'banhmi'),
      item('bread', 100, 170, 0.62, 15, 0.3, 'bread', { happy: true }),
      item('banhmi', 790, 225, 0.65, 18, 0.35, 'banhmi'),
      item('bread', 965, 130, 0.65, -12, 0.4, 'bread', { happy: true }),
      item('banhmi', 1080, 290, 0.65, 20, 0.45, 'banhmi'),
      item('bread', 820, 440, 0.65, -18, 0.5, 'bread', { happy: true }),
      item('banhmi', 400, 465, 0.65, 15, 0.55, 'banhmi'),
      item('planet', 1110, 85, 0.55, 0, 0.6, 'bread', { color: '#CDB9EB', happy: true }),
      item('planet', 1100, 465, 0.62, 0, 0.7, 'bread', { color: '#B9DDF0', ring: true }),
      item('star', 75, 55, 0.65, 0, 0.35, 'bread', { happy: true }),
      item('ufo', 745, 335, 0.45, -10, 0.5, 'bread'),
      item('rocket', 470, 95, 0.43, 35, 0.45, 'bread')
    ]
  }
]
