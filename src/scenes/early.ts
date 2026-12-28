import { item, type SceneDef } from './types'

export const EARLY: SceneDef[] = [
  {
    level: 1,
    bg: 'kitchen',
    items: [
      item('stove', 190, 235, 1.12),
      item('board', 550, 326, 1.15, -4),
      item('banhmi', 550, 315, 1.65, -12),
      item('knife', 865, 303, 0.9, 15),
      item('jar', 190, 438, 0.95),
      item('bowl', 325, 158, 0.58),
      item('cilantro', 300, 455, 0.8, -15),
      item('bowl', 1000, 218, 1.02, 0, 2, 'banhmi', { color: '#CDB9EB', carrots: true }),
      item('bowl', 1030, 397, 0.85),
      item('robot', 850, 153, 0.65),
      item('bread', 850, 455, 0.65, 12, 2, 'bread', { happy: true }),
      item('person', 240, 635, 0.91),
      item('person', 435, 638, 0.85, 0, 2, 'victim', { color: '#F5B8C5' }),
      item('stool', 930, 635, 0.85, 0, 2, 'crumb', { color: '#B9DDF0' }),
      item('plant', 1100, 632, 0.8),
      item('crumb', 735, 192, 0.8),
      item('crumb', 420, 365, 0.7)
    ]
  },
  {
    level: 2,
    bg: 'sidewalk',
    items: [
      item('stand', 180, 220, 0.8),
      item('stool', 360, 280, 0.8, 0, 0.3, 'crumb', { color: '#F5B8C5' }),
      item('stool', 470, 300, 0.75, 0, 0.45, 'crumb', { color: '#C9E8F2' }),
      item('person', 620, 250, 0.7, 0, 0.18, 'victim'),
      item('person', 760, 270, 0.68, 0, 0.32, 'victim', { color: '#F5B8C5' }),
      item('person', 900, 250, 0.7, 0, 0.48, 'victim', { color: '#FFE5A0' }),
      item('jar', 1040, 240, 0.7, 0, 0.7, 'bread'),
      item('plant', 120, 520, 0.8, 0, 0.5, 'crumb'),
      item('tree', 1080, 540, 0.85, 0, 0.6, 'crater'),
      item('bread', 500, 520, 0.55, 8, 0.2, 'bread', { happy: true }),
      item('robot', 300, 500, 0.6),
      item('flower', 700, 560, 0.9, 0, 0.35, 'crumb')
    ]
  },
  {
    level: 3,
    bg: 'market',
    items: [
      item('stand', 160, 200, 0.7),
      item('stand', 420, 190, 0.65),
      item('bowl', 640, 180, 0.7, 0, 0.3, 'bread', { carrots: true }),
      item('scooter', 860, 260, 0.8, 20, 0.4, 'bread'),
      item('scooter', 1040, 300, 0.75, -15, 0.55, 'bread', { color: '#F8CDAE' }),
      item('person', 280, 420, 0.65, 0, 0.25, 'victim'),
      item('person', 500, 450, 0.62, 0, 0.45, 'victim', { color: '#CDB9EB' }),
      item('house', 780, 160, 0.55, 0, 0.7, 'banhmi', { color: '#FFE5A0', dark: '#EBCF83' }),
      item('flower', 980, 520, 1, 0, 0.35, 'crumb'),
      item('tree', 120, 560, 0.8, 0, 0.6, 'crater'),
      item('jar', 600, 540, 0.7, 0, 0.5, 'bread'),
      item('robot', 360, 560, 0.55)
    ]
  },
  {
    level: 4,
    bg: 'block',
    items: [
      item('house', 180, 150, 0.7, 0, 0.35, 'banhmi', { color: '#F5C5CE', dark: '#E9AAB9' }),
      item('house', 460, 140, 0.68, 0, 0.5, 'banhmi', { color: '#C9E8F2', dark: '#A9D0DE', happy: true }),
      item('house', 760, 150, 0.7, 0, 0.65, 'banhmi', { color: '#CDB9EB', dark: '#B8A1D9' }),
      item('house', 1040, 160, 0.66, 0, 0.8, 'banhmi', { color: '#F8CDAE', dark: '#E9B18F' }),
      item('bike', 240, 380, 1, 0, 0.3, 'bread'),
      item('bike', 520, 400, 1, 10, 0.45, 'bread', { color: '#F5B8C5' }),
      item('person', 700, 390, 0.6, 0, 0.25, 'victim'),
      item('car', 940, 420, 0.7, 90, 0.55, 'bread', { color: '#BDE5A8' }),
      item('tree', 140, 580, 0.75, 0, 0.4, 'crater'),
      item('tree', 1080, 580, 0.75, 0, 0.7, 'crater'),
      item('stand', 600, 560, 0.7)
    ]
  },
  {
    level: 5,
    bg: 'avenue',
    items: [
      item('bus', 220, 280, 0.9, 0, 0.3, 'banhmi'),
      item('car', 480, 250, 0.75, 0, 0.4, 'bread', { color: '#F5B8C5' }),
      item('car', 700, 340, 0.8, 180, 0.5, 'bread', { color: '#B9DDF0', happy: true }),
      item('bus', 980, 300, 0.85, 0, 0.65, 'banhmi', { color: '#CDB9EB' }),
      item('tree', 140, 160, 0.8, 0, 0.35, 'crater'),
      item('tree', 360, 150, 0.75, 0, 0.45, 'crater'),
      item('tree', 860, 150, 0.8, 0, 0.55, 'crater'),
      item('tree', 1100, 170, 0.78, 0, 0.7, 'crater'),
      item('person', 560, 520, 0.6, 0, 0.25, 'victim'),
      item('person', 760, 540, 0.58, 0, 0.4, 'victim', { color: '#FFE5A0' }),
      item('house', 200, 540, 0.55, 0, 0.75, 'banhmi'),
      item('stand', 1000, 560, 0.65)
    ]
  }
]
