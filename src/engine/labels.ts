import { worldToScreen } from '../game/camera'
import type { World } from '../game/world'
import type { Lang } from '../i18n'

type Mark = { map: number; x: number; y: number; en: string; ru: string; subEn?: string; subRu?: string }

export const MARKS: Mark[] = [
  { map: 1, x: 4350, y: 3208, en: 'HAN RIVER', ru: 'РЕКА ХАН' },
  { map: 1, x: 4370, y: 1876, en: 'CẦU RỒNG', ru: 'CẦU RỒNG', subEn: 'Dragon Bridge', subRu: 'Мост Дракона' },
  { map: 1, x: 5045, y: 2088, en: 'MY KHE BEACH', ru: 'ПЛЯЖ МИ КХЕ' },
  { map: 2, x: 330, y: 160, en: 'CHINA', ru: 'КИТАЙ' },
  { map: 2, x: 255, y: 550, en: 'INDIA', ru: 'ИНДИЯ' },
  { map: 2, x: 1090, y: 126, en: 'MONGOLIA', ru: 'МОНГОЛИЯ' },
  { map: 2, x: 1180, y: 300, en: 'JAPAN', ru: 'ЯПОНИЯ' },
  { map: 2, x: 1020, y: 250, en: 'KOREA', ru: 'КОРЕЯ' },
  { map: 2, x: 1000, y: 620, en: 'PHILIPPINES', ru: 'ФИЛИППИНЫ' },
  { map: 2, x: 180, y: 835, en: 'INDIAN OCEAN', ru: 'ИНДИЙСКИЙ ОКЕАН' },
  { map: 2, x: 1320, y: 365, en: 'PACIFIC OCEAN', ru: 'ТИХИЙ ОКЕАН' },
  { map: 2, x: 678, y: 538, en: 'LAOS', ru: 'ЛАОС' },
  { map: 2, x: 900, y: 280, en: 'CHINA', ru: 'КИТАЙ' },
  { map: 2, x: 718, y: 498, en: 'HANOI', ru: 'ХАНОЙ' },
  { map: 2, x: 742, y: 558, en: 'CẦU RỒNG', ru: 'CẦU RỒNG', subEn: 'Dragon Bridge', subRu: 'Мост Дракона' },
  { map: 2, x: 746, y: 562, en: 'DA NANG', ru: 'ДАНАНГ' },
  { map: 2, x: 744, y: 616, en: 'HO CHI MINH CITY', ru: 'ХОШИМИН' },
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
  { map: 4, x: 1190, y: 805, en: 'FINAL COSMIC COALITION', ru: 'ФИНАЛЬНЫЙ КОСМИЧЕСКИЙ СОЮЗ' },
  { map: 4, x: 330, y: 720, en: 'OUR SOLAR SYSTEM', ru: 'НАША СОЛНЕЧНАЯ СИСТЕМА' }
]

export function paintLabels(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number, lang: Lang): void {
  ctx.save()
  const narrow = cssW <= 599
  ctx.font = narrow ? '800 12px Nunito, sans-serif' : '800 15px Nunito, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 4
  ctx.strokeStyle = '#FFF8EC'
  ctx.fillStyle = '#4A3728'
  const placed: { x: number; y: number; hw: number; hh: number }[] = []
  for (const mark of MARKS) {
    if (mark.map !== w.mapId) continue
    const p = worldToScreen(w, mark.x, mark.y, cssW, cssH)
    const text = lang === 'ru' ? mark.ru : mark.en
    const sub = lang === 'ru' ? mark.subRu : mark.subEn
    const hw = Math.max(ctx.measureText(text).width, sub ? ctx.measureText(sub).width : 0) / 2 + 8
    const hh = sub ? (narrow ? 20 : 24) : (narrow ? 11 : 13)
    const bot = narrow ? 90 : 8
    const x0 = Math.max(hw + 4, Math.min(cssW - hw - 4, p.x))
    const y0 = Math.max(hh + 4, Math.min(cssH - hh - bot, p.y))
    let x = x0
    let y = y0
    if (p.x < -20 || p.y < -20 || p.x > cssW + 20 || p.y > cssH + 20) continue
    const spots = narrow
      ? [[0, 0], [0, 16], [0, -16], [20, 0], [-20, 0], [0, 32], [0, -32], [0, 46], [18, 16], [-18, 16], [-56, 8], [-72, 18], [-88, 32], [-88, 40], [56, 8], [40, 28]]
      : [[0, 0], [0, 18], [0, -18], [22, 0], [-22, 0], [0, 32], [0, -32], [18, 16], [-18, 16], [18, -16], [-18, -16]]
    const drift = narrow ? 96 : 36
    let placedOk = false
    for (const spot of spots) {
      const nx = Math.max(hw + 4, Math.min(cssW - hw - 4, x0 + spot[0]))
      const ny = Math.max(hh + 4, Math.min(cssH - hh - bot, y0 + spot[1]))
      if (Math.abs(nx - x0) > drift || Math.abs(ny - y0) > drift) continue
      let clash = false
      for (const prev of placed) {
        if (Math.abs(prev.x - nx) < prev.hw + hw + 4 && Math.abs(prev.y - ny) < prev.hh + hh + 3) clash = true
      }
      if (!clash) {
        x = nx
        y = ny
        placedOk = true
        break
      }
    }
    if (!placedOk) continue
    placed.push({ x, y, hw, hh })
    ctx.strokeText(text, x, y)
    ctx.fillText(text, x, y)
    if (sub) {
      ctx.font = narrow ? '700 10px Nunito, sans-serif' : '700 11px Nunito, sans-serif'
      ctx.strokeText(sub, x, y + (narrow ? 11 : 13))
      ctx.fillText(sub, x, y + (narrow ? 11 : 13))
      ctx.font = narrow ? '800 12px Nunito, sans-serif' : '800 15px Nunito, sans-serif'
    }
  }
  ctx.restore()
}
