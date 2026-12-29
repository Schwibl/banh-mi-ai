import { worldToScreen } from '../game/camera'
import type { World } from '../game/world'
import type { Lang } from '../i18n'

type Mark = { map: number; x: number; y: number; en: string; ru: string }

const MARKS: Mark[] = [
  { map: 1, x: 4350, y: 3208, en: 'HAN RIVER', ru: 'РЕКА ХАН' },
  { map: 1, x: 4370, y: 1876, en: 'CẦU RỒNG', ru: 'CẦU RỒNG' },
  { map: 1, x: 5045, y: 2088, en: 'MY KHE BEACH', ru: 'ПЛЯЖ МИ КХЕ' },
  { map: 2, x: 330, y: 160, en: 'CHINA', ru: 'КИТАЙ' },
  { map: 2, x: 255, y: 550, en: 'INDIA', ru: 'ИНДИЯ' },
  { map: 2, x: 1090, y: 126, en: 'MONGOLIA', ru: 'МОНГОЛИЯ' },
  { map: 2, x: 1335, y: 270, en: 'JAPAN', ru: 'ЯПОНИЯ' },
  { map: 2, x: 1050, y: 315, en: 'KOREA', ru: 'КОРЕЯ' },
  { map: 2, x: 1065, y: 610, en: 'PHILIPPINES', ru: 'ФИЛИППИНЫ' },
  { map: 2, x: 180, y: 835, en: 'INDIAN OCEAN', ru: 'ИНДИЙСКИЙ ОКЕАН' },
  { map: 2, x: 1320, y: 365, en: 'PACIFIC OCEAN', ru: 'ТИХИЙ ОКЕАН' },
  { map: 2, x: 535, y: 290, en: 'LAOS', ru: 'ЛАОС' },
  { map: 2, x: 900, y: 140, en: 'CHINA', ru: 'КИТАЙ' },
  { map: 2, x: 525, y: 190, en: 'HANOI', ru: 'ХАНОЙ' },
  { map: 2, x: 710, y: 750, en: 'HO CHI MINH CITY', ru: 'ХОШИМИН' },
  { map: 2, x: 812, y: 468, en: 'CẦU RỒNG', ru: 'CẦU RỒNG' },
  { map: 2, x: 812, y: 528, en: 'DA NANG', ru: 'ДАНАНГ' },
  { map: 3, x: 190, y: 655, en: 'SUN', ru: 'СОЛНЦЕ' },
  { map: 3, x: 390, y: 350, en: 'MERCURY', ru: 'МЕРКУРИЙ' },
  { map: 3, x: 385, y: 716, en: 'VENUS', ru: 'ВЕНЕРА' },
  { map: 3, x: 425, y: 201, en: 'MARS', ru: 'МАРС' },
  { map: 3, x: 755, y: 811, en: 'JUPITER', ru: 'ЮПИТЕР' },
  { map: 3, x: 1335, y: 325, en: 'SATURN', ru: 'САТУРН' },
  { map: 3, x: 1330, y: 530, en: 'URANUS', ru: 'УРАН' },
  { map: 3, x: 1325, y: 703, en: 'NEPTUNE', ru: 'НЕПТУН' },
  { map: 3, x: 735, y: 390, en: 'DA NANG', ru: 'ДАНАНГ' },
  { map: 3, x: 820, y: 674, en: 'EARTH', ru: 'ЗЕМЛЯ' },
  { map: 3, x: 1140, y: 360, en: 'MOON', ru: 'ЛУНА' },
  { map: 4, x: 790, y: 548, en: 'GALACTIC CORE', ru: 'ЦЕНТР ГАЛАКТИКИ' },
  { map: 4, x: 1190, y: 805, en: 'COSMIC COALITION', ru: 'КОСМИЧЕСКИЙ СОЮЗ' },
  { map: 4, x: 330, y: 720, en: 'OUR SOLAR SYSTEM', ru: 'НАША СОЛНЕЧНАЯ СИСТЕМА' }
]

export function paintLabels(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number, lang: Lang): void {
  ctx.save()
  ctx.font = '800 15px Nunito, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 4
  ctx.strokeStyle = '#FFF8EC'
  ctx.fillStyle = '#4A3728'
  const placed: { x: number; y: number }[] = []
  for (const mark of MARKS) {
    if (mark.map !== w.mapId) continue
    const p = worldToScreen(w, mark.x, mark.y, cssW, cssH)
    if (p.x < 8 || p.y < 8 || p.x > cssW - 8 || p.y > cssH - 8) continue
    let clash = false
    for (const prev of placed) {
      if (Math.abs(prev.x - p.x) < 78 && Math.abs(prev.y - p.y) < 18) clash = true
    }
    if (clash) continue
    placed.push(p)
    const text = lang === 'ru' ? mark.ru : mark.en
    ctx.strokeText(text, p.x, p.y)
    ctx.fillText(text, p.x, p.y)
  }
  ctx.restore()
}
