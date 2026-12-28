import { item, type SceneDef } from './types'

export const MID: SceneDef[] = [
  {
    level: 6,
    bg: 'street',
    items: [
      item('house', 120, 94, 0.86, 0, 0.4, 'banhmi', { color: '#F5C5CE', dark: '#E9AAB9' }),
      item('house', 360, 94, 0.86, 0, 0.5, 'banhmi', { color: '#C9E8F2', dark: '#A9D0DE', happy: true }),
      item('house', 600, 94, 0.86, 0, 0.6, 'banhmi', { color: '#FFE5A0', dark: '#EBCF83' }),
      item('house', 840, 94, 0.86, 0, 0.7, 'banhmi', { color: '#CDB9EB', dark: '#B8A1D9', happy: true }),
      item('house', 1080, 94, 0.86, 0, 0.8, 'banhmi', { color: '#F8CDAE', dark: '#E9B18F' }),
      item('stand', 160, 211, 0.58),
      item('car', 155, 365, 0.83, 90, 0.3, 'bread', { color: '#F5B8C5' }),
      item('car', 390, 305, 0.72, 90, 0.45, 'bread', { color: '#B9DDF0', happy: true }),
      item('scooter', 455, 441, 0.75, -90, 0.35, 'bread', { color: '#FFE5A0' }),
      item('car', 790, 438, 0.83, -90, 0.55, 'bread', { color: '#BDE5A8' }),
      item('car', 1040, 310, 0.85, 90, 0.65, 'bread', { color: '#CDB9EB', happy: true }),
      item('victim', 300, 530, 0.48, 5, 0.2, 'victim'),
      item('person', 585, 365, 0.5, 0, 0.25, 'victim', { color: '#F5B8C5', happy: true }),
      item('tree', 90, 640, 0.85, 0, 0.5, 'crater'),
      item('tree', 1130, 640, 0.8, 0, 0.7, 'crater'),
      item('stand', 490, 635, 0.75),
      item('flower', 365, 650, 0.8, 0, 0.4, 'crumb')
    ]
  },
  {
    level: 7,
    bg: 'hood',
    items: [
      item('house', 180, 160, 0.7, 0, 0.35, 'banhmi'),
      item('house', 480, 150, 0.68, 0, 0.5, 'banhmi', { color: '#C9E8F2', dark: '#A9D0DE' }),
      item('house', 820, 160, 0.7, 0, 0.65, 'banhmi', { color: '#FFE5A0', dark: '#EBCF83' }),
      item('tree', 1040, 200, 0.9, 0, 0.4, 'crater'),
      item('tree', 140, 420, 0.85, 0, 0.45, 'crater'),
      item('person', 360, 360, 0.6, 0, 0.25, 'victim'),
      item('person', 620, 380, 0.58, 0, 0.4, 'victim', { color: '#F5B8C5' }),
      item('stand', 900, 400, 0.7),
      item('flower', 500, 560, 1, 0, 0.3, 'crumb'),
      item('robot', 280, 560, 0.55),
      item('car', 740, 560, 0.7, 0, 0.55, 'bread'),
      item('plant', 1080, 560, 0.8, 0, 0.6, 'crumb')
    ]
  },
  {
    level: 8,
    bg: 'city',
    items: [
      item('city', 200, 220, 1.1, 0, 0.35, 'banhmi'),
      item('city', 480, 180, 1.3, 0, 0.5, 'banhmi'),
      item('city', 780, 210, 1.15, 0, 0.65, 'banhmi'),
      item('city', 1040, 240, 1, 0, 0.8, 'banhmi'),
      item('car', 260, 460, 0.7, 0, 0.3, 'bread'),
      item('bus', 560, 480, 0.85, 0, 0.45, 'banhmi'),
      item('plane', 900, 140, 0.8, 10, 0.55, 'bread'),
      item('person', 400, 600, 0.55, 0, 0.25, 'victim'),
      item('tree', 120, 600, 0.7, 0, 0.4, 'crater'),
      item('tree', 1080, 600, 0.7, 0, 0.7, 'crater'),
      item('stand', 760, 600, 0.65)
    ]
  },
  {
    level: 9,
    bg: 'region',
    items: [
      item('tree', 160, 180, 1, 0, 0.3, 'bread', { color: '#F5C982' }),
      item('tree', 340, 160, 0.95, 0, 0.4, 'bread', { color: '#F5C982' }),
      item('tree', 520, 180, 1, 0, 0.5, 'bread', { color: '#E8AC62' }),
      item('house', 780, 180, 0.6, 0, 0.55, 'banhmi'),
      item('bus', 1040, 260, 0.8, 0, 0.45, 'banhmi'),
      item('car', 240, 420, 0.7, 0, 0.35, 'bread'),
      item('stand', 500, 440, 0.75),
      item('person', 720, 430, 0.55, 0, 0.25, 'victim'),
      item('tank', 960, 460, 0.7, 0, 0.7, 'bread'),
      item('flower', 180, 600, 1, 0, 0.4, 'crumb'),
      item('robot', 600, 600, 0.55),
      item('crumb', 860, 600, 1.2)
    ]
  },
  {
    level: 10,
    bg: 'country',
    items: [
      item('tank', 200, 240, 0.9, 10, 0.3, 'bread'),
      item('tank', 460, 220, 0.85, -8, 0.45, 'bread', { color: '#F5C5CE' }),
      item('tank', 740, 250, 0.9, 12, 0.6, 'bread', { color: '#C9E8F2' }),
      item('city', 1020, 200, 1.1, 0, 0.7, 'banhmi'),
      item('bus', 280, 460, 0.85, 0, 0.35, 'banhmi'),
      item('car', 560, 480, 0.75, 0, 0.4, 'bread'),
      item('house', 840, 470, 0.6, 0, 0.55, 'banhmi'),
      item('tree', 140, 600, 0.75, 0, 0.5, 'crater'),
      item('tree', 1080, 600, 0.75, 0, 0.75, 'crater'),
      item('stand', 640, 600, 0.7),
      item('person', 400, 600, 0.5, 0, 0.25, 'victim')
    ]
  }
]
