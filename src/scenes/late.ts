import { item, type SceneDef } from './types'

export const LATE: SceneDef[] = [
  {
    level: 11,
    bg: 'continent',
    items: [
      item('tree', 180, 200, 1.2, 0, 0.3, 'crater'),
      item('tree', 400, 160, 1.3, 0, 0.4, 'crater'),
      item('city', 700, 180, 1.2, 0, 0.5, 'banhmi'),
      item('ship', 980, 260, 0.9, 0, 0.45, 'bread'),
      item('tank', 240, 420, 0.8, 0, 0.55, 'bread'),
      item('bus', 520, 440, 0.85, 0, 0.35, 'banhmi'),
      item('stand', 800, 450, 0.75),
      item('person', 1040, 460, 0.55, 0, 0.25, 'victim'),
      item('planet', 160, 580, 0.45, 0, 0.8, 'bread', { color: '#BDE5A8', happy: true }),
      item('crumb', 600, 600, 1.4)
    ]
  },
  {
    level: 12,
    bg: 'ocean',
    items: [
      item('ship', 200, 220, 1, 10, 0.3, 'bread'),
      item('ship', 480, 180, 0.9, -8, 0.45, 'bread'),
      item('ship', 780, 240, 1, 6, 0.55, 'bread'),
      item('planet', 1040, 200, 0.55, 0, 0.7, 'bread', { color: '#BDE5A8', happy: true }),
      item('bread', 320, 420, 0.7, -15, 0.25, 'bread', { happy: true }),
      item('banhmi', 620, 400, 0.6, 12, 0.35, 'banhmi'),
      item('cloud', 900, 380, 0.7, 0, 0.5, 'bread'),
      item('ufo', 180, 540, 0.6, 0, 0.65, 'bread'),
      item('star', 500, 580, 0.55, 0, 0.4, 'bread', { happy: true }),
      item('stand', 860, 560, 0.65)
    ]
  },
  {
    level: 13,
    bg: 'sky',
    items: [
      item('cloud', 200, 160, 0.9, 0, 0.3, 'bread'),
      item('cloud', 520, 140, 1, 0, 0.4, 'bread'),
      item('cloud', 860, 170, 0.85, 0, 0.5, 'bread'),
      item('plane', 340, 320, 1, 8, 0.35, 'bread'),
      item('plane', 760, 300, 0.95, -10, 0.5, 'bread'),
      item('rocket', 1040, 280, 0.7, 20, 0.65, 'bread'),
      item('sun', 160, 480, 0.55, 0, 0.8, 'bread'),
      item('star', 480, 520, 0.6, 0, 0.45, 'bread', { happy: true }),
      item('banhmi', 760, 540, 0.55, 10, 0.25, 'banhmi'),
      item('ufo', 1040, 540, 0.6, 0, 0.7, 'bread')
    ]
  },
  {
    level: 14,
    bg: 'orbit',
    items: [
      item('earth', 600, 380, 0.85, 0, 0.92, 'banhmi', { toast: 0.4 }),
      item('satellite', 180, 160, 0.85, -20, 0.3, 'bread'),
      item('satellite', 1020, 180, 0.8, 18, 0.45, 'bread'),
      item('rocket', 240, 520, 0.75, 30, 0.4, 'bread'),
      item('rocket', 980, 500, 0.7, -25, 0.55, 'bread'),
      item('star', 420, 120, 0.55, 0, 0.35, 'bread', { happy: true }),
      item('star', 800, 120, 0.5, 0, 0.5, 'bread'),
      item('planet', 160, 340, 0.5, 0, 0.75, 'bread', { color: '#F5C5CE', ring: true }),
      item('ufo', 1040, 360, 0.55, 0, 0.6, 'bread')
    ]
  },
  {
    level: 15,
    bg: 'planet',
    items: [
      item('earth', 600, 360, 1.2, 0, 0.95, 'banhmi', { toast: 0.7 }),
      item('banhmi', 480, 205, 0.55, -30, 0.2, 'banhmi'),
      item('bread', 755, 470, 0.65, -25, 0.25, 'bread', { happy: true }),
      item('city', 745, 245, 0.65, 0, 0.4, 'banhmi'),
      item('tank', 735, 355, 0.48, -20, 0.5, 'bread'),
      item('satellite', 180, 155, 0.85, -20, 0.35, 'bread'),
      item('rocket', 1030, 180, 0.9, 35, 0.45, 'bread'),
      item('planet', 155, 520, 0.85, 0, 0.7, 'bread', { color: '#F5C5CE', ring: true }),
      item('ufo', 235, 340, 0.7, -10, 0.6, 'bread'),
      item('cloud', 965, 365, 0.65, 0, 0.3, 'bread'),
      item('star', 410, 80, 0.65, 0, 0.4, 'bread', { happy: true }),
      item('star', 810, 85, 0.55, 0, 0.5, 'bread'),
      item('star', 1130, 350, 0.55, 0, 0.65, 'bread', { happy: true })
    ]
  }
]
