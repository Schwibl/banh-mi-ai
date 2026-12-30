import { worldToScreen } from '../game/camera'
import type { World } from '../game/world'
import type { Lang } from '../i18n'
import { settleMap2 } from './label-fit'

type Mark = { map: number; x: number; y: number; en: string; ru: string; subEn?: string; subRu?: string; rot?: number }

export const MARKS: Mark[] = [
  { map: 1, x: 4350, y: 3208, en: 'HAN RIVER', ru: 'РЕКА ХАН' },
  { map: 1, x: 4370, y: 1876, en: 'CẦU RỒNG', ru: 'CẦU RỒNG', subEn: 'Dragon Bridge', subRu: 'Мост Дракона' },
  { map: 1, x: 7410, y: 2480, en: 'MY KHE BEACH', ru: 'ПЛЯЖ МИ КХЕ', rot: -90 },
  { map: 1, x: 6200, y: 640, en: 'SƠN TRÀ', ru: 'ШОНЧА', subEn: 'Son Tra district', subRu: 'район Шонча' },
  { map: 1, x: 6840, y: 3840, en: 'MARBLE MOUNTAINS', ru: 'МРАМОРНЫЕ ГОРЫ' },
  { map: 2, x: 330, y: 160, en: 'CHINA', ru: 'КИТАЙ' },
  { map: 2, x: 255, y: 550, en: 'INDIA', ru: 'ИНДИЯ' },
  { map: 2, x: 1090, y: 126, en: 'MONGOLIA', ru: 'МОНГОЛИЯ' },
  { map: 2, x: 1180, y: 300, en: 'JAPAN', ru: 'ЯПОНИЯ' },
  { map: 2, x: 1020, y: 250, en: 'KOREA', ru: 'КОРЕЯ' },
  { map: 2, x: 1000, y: 620, en: 'PHILIPPINES', ru: 'ФИЛИППИНЫ' },
  { map: 2, x: 180, y: 835, en: 'INDIAN OCEAN', ru: 'ИНДИЙСКИЙ ОКЕАН' },
  { map: 2, x: 1320, y: 365, en: 'PACIFIC OCEAN', ru: 'ТИХИЙ ОКЕАН' },
  { map: 2, x: 670, y: 508, en: 'LAOS', ru: 'ЛАОС' },
  { map: 2, x: 860, y: 335, en: 'CHINA', ru: 'КИТАЙ' },
  { map: 2, x: 644, y: 560, en: 'THAILAND', ru: 'ТАИЛАНД' },
  { map: 2, x: 704, y: 604, en: 'CAMBODIA', ru: 'КАМБОДЖА' },
  { map: 2, x: 716, y: 492, en: 'HANOI', ru: 'ХАНОЙ' },
  { map: 2, x: 760, y: 580, en: 'DA NANG', ru: 'ДАНАНГ' },
  { map: 2, x: 718, y: 640, en: 'HO CHI MINH CITY', ru: 'ХОШИМИН' },
  { map: 2, x: 868, y: 492, en: 'EAST SEA', ru: 'ВОСТОЧНОЕ МОРЕ' },
  { map: 2, x: 848, y: 538, en: 'Quần đảo Hoàng Sa', ru: 'Quần đảo Hoàng Sa' },
  { map: 2, x: 876, y: 672, en: 'Quần đảo Trường Sa', ru: 'Quần đảo Trường Sa' },
  { map: 3, x: 190, y: 655, en: 'SUN', ru: 'СОЛНЦЕ' },
  { map: 3, x: 390, y: 350, en: 'MERCURY', ru: 'МЕРКУРИЙ' },
  { map: 3, x: 385, y: 716, en: 'VENUS', ru: 'ВЕНЕРА' },
  { map: 3, x: 425, y: 201, en: 'MARS', ru: 'МАРС' },
  { map: 3, x: 960, y: 700, en: 'JUPITER', ru: 'ЮПИТЕР' },
  { map: 3, x: 1000, y: 168, en: 'SATURN', ru: 'САТУРН' },
  { map: 3, x: 1330, y: 530, en: 'URANUS', ru: 'УРАН' },
  { map: 3, x: 1325, y: 703, en: 'NEPTUNE', ru: 'НЕПТУН' },
  { map: 3, x: 858, y: 404, en: 'DA NANG', ru: 'ДАНАНГ' },
  { map: 3, x: 820, y: 548, en: 'EARTH', ru: 'ЗЕМЛЯ' },
  { map: 3, x: 1140, y: 360, en: 'MOON', ru: 'ЛУНА' },
  { map: 4, x: 790, y: 548, en: 'GALACTIC CORE', ru: 'ЦЕНТР ГАЛАКТИКИ' },
  { map: 4, x: 1190, y: 805, en: 'FINAL COSMIC COALITION', ru: 'ФИНАЛЬНЫЙ КОСМИЧЕСКИЙ СОЮЗ' },
  { map: 4, x: 442, y: 667, en: 'OUR SOLAR SYSTEM', ru: 'НАША СОЛНЕЧНАЯ СИСТЕМА' }
]

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  if (ctx.measureText(text).width <= maxW) return [text]
  const words = text.split(' ')
  if (words.length < 2) return [text]
  const lines: string[] = []
  let cur = words[0]
  for (let i = 1; i < words.length; i++) {
    const next = cur + ' ' + words[i]
    if (ctx.measureText(next).width <= maxW) cur = next
    else {
      lines.push(cur)
      cur = words[i]
    }
  }
  lines.push(cur)
  return lines
}

export function paintLabels(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number, lang: Lang): void {
  ctx.save()
  const narrow = cssW <= 599
  ctx.font = narrow ? '800 12px Nunito, "Noto Sans", "Segoe UI", sans-serif' : '800 15px Nunito, "Noto Sans", "Segoe UI", sans-serif'
  if (typeof document !== 'undefined') void document.fonts?.load(ctx.font, 'Quần đảo Hoàng Sa Trường')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 4
  ctx.strokeStyle = '#FFF8EC'
  ctx.fillStyle = '#4A3728'
  const placed: { x: number; y: number; hw: number; hh: number; lines: string[]; sub?: string; lineH: number; bot: number; rot: number; scale: number }[] = []
  const maxW = Math.max(40, cssW - 16)
  for (const mark of MARKS) {
    if (mark.map !== w.mapId) continue
    if (w.level === 7 && mark.en === 'JUPITER') continue
    if (w.level === 7 && cssW > 599 && mark.en === 'SATURN') continue
    const p = worldToScreen(w, mark.x, mark.y, cssW, cssH)
    if (p.x < -40 || p.y < -40 || p.x > cssW + 40 || p.y > cssH + 40) continue
    const text = lang === 'ru' ? mark.ru : mark.en
    const sub = lang === 'ru' ? mark.subRu : mark.subEn
    const island = text === 'Quần đảo Hoàng Sa' || text === 'Quần đảo Trường Sa'
    const lines = wrapLines(ctx, text, island && cssW <= 1280 ? Math.min(maxW, narrow ? 72 : 96) : narrow && text.length > 13 ? Math.min(maxW, 84) : maxW)
    let textW = 0
    for (const line of lines) textW = Math.max(textW, ctx.measureText(line).width)
    if (sub) textW = Math.max(textW, ctx.measureText(sub).width)
    let hw = Math.min(maxW / 2, textW / 2 + 8)
    const lineH = narrow ? 13 : 16
    let hh = (lines.length * lineH) / 2 + (sub ? (narrow ? 10 : 12) : 2)
    if (mark.rot) {
      const swap = hw
      hw = hh
      hh = swap
    }
    const bot = narrow ? 90 : 8
    const x0 = Math.max(hw + 4, Math.min(cssW - hw - 4, p.x))
    const y0 = Math.max(hh + 4, Math.min(cssH - hh - bot, p.y))
    let x = x0
    let y = y0
    const spots = narrow
      ? [[0, 0], [0, 16], [0, -16], [22, 0], [-22, 0], [0, 32], [0, -32], [28, 18], [-28, 18], [28, -18], [-28, -18], [0, 48], [0, -48], [44, 0], [-44, 0], [0, 64], [-56, 24], [56, 24]]
      : [[0, 0], [0, 18], [0, -18], [24, 0], [-24, 0], [0, 34], [0, -34], [28, 16], [-28, 16], [28, -16], [-28, -16], [0, 50], [42, 0], [-42, 0], [0, -50]]
    const drift = narrow ? 28 : 36
    let placedOk = false
    for (const spot of spots) {
      const nx = Math.max(hw + 4, Math.min(cssW - hw - 4, x0 + spot[0]))
      const ny = Math.max(hh + 4, Math.min(cssH - hh - bot, y0 + spot[1]))
      if (Math.abs(nx - x0) > drift || Math.abs(ny - y0) > drift) continue
      if (!hits(placed, nx, ny, hw, hh)) {
        x = nx
        y = ny
        placedOk = true
        break
      }
    }
    if (!placedOk) {
      x = x0
      y = y0
      for (let step = 1; step <= 10; step++) {
        const ny = Math.max(hh + 4, Math.min(cssH - hh - bot, y0 + step * (narrow ? 14 : 16)))
        if (!hits(placed, x, ny, hw, hh)) {
          y = ny
          break
        }
      }
    }
    placed.push({ x, y, hw, hh, lines, sub, lineH, bot, rot: mark.rot ?? 0, scale: 1 })
  }
  separate(placed, cssW, cssH)
  if (w.mapId === 2) settleMap2(placed, MARKS.filter((mark) => mark.map === 2), w, cssW, cssH)
  for (const item of placed) {
    ctx.save()
    if (item.scale !== 1) {
      ctx.translate(item.x, item.y)
      ctx.scale(item.scale, item.scale)
      ctx.translate(-item.x, -item.y)
    }
    if (item.rot) {
      ctx.translate(item.x, item.y)
      ctx.rotate((item.rot * Math.PI) / 180)
      ctx.translate(-item.x, -item.y)
    }
    const top = item.y - ((item.lines.length - 1) * item.lineH) / 2
    for (let i = 0; i < item.lines.length; i++) {
      ctx.strokeText(item.lines[i], item.x, top + i * item.lineH)
      ctx.fillText(item.lines[i], item.x, top + i * item.lineH)
    }
    if (item.sub) {
      ctx.font = narrow ? '700 10px Nunito, "Noto Sans", "Segoe UI", sans-serif' : '700 11px Nunito, "Noto Sans", "Segoe UI", sans-serif'
      ctx.strokeText(item.sub, item.x, item.y + item.hh - 2)
      ctx.fillText(item.sub, item.x, item.y + item.hh - 2)
      ctx.font = narrow ? '800 12px Nunito, "Noto Sans", "Segoe UI", sans-serif' : '800 15px Nunito, "Noto Sans", "Segoe UI", sans-serif'
    }
    ctx.restore()
  }
  ctx.restore()
}

function separate(placed: { x: number; y: number; hw: number; hh: number; bot: number }[], cssW: number, cssH: number): void {
  for (let n = 0; n < 10; n++) {
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i]
        const b = placed[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const ox = a.hw + b.hw + 6 - Math.abs(dx)
        const oy = a.hh + b.hh + 4 - Math.abs(dy)
        if (ox <= 0 || oy <= 0) continue
        if (oy <= ox) {
          const dir = dy < 0 ? -1 : 1
          a.y -= dir * (oy / 2 + 0.5)
          b.y += dir * (oy / 2 + 0.5)
        } else {
          const dir = dx < 0 ? -1 : 1
          a.x -= dir * (ox / 2 + 0.5)
          b.x += dir * (ox / 2 + 0.5)
        }
        clampLabel(a, cssW, cssH)
        clampLabel(b, cssW, cssH)
      }
    }
  }
}

function clampLabel(item: { x: number; y: number; hw: number; hh: number; bot: number }, cssW: number, cssH: number): void {
  item.x = Math.max(item.hw + 4, Math.min(cssW - item.hw - 4, item.x))
  item.y = Math.max(item.hh + 4, Math.min(cssH - item.hh - item.bot, item.y))
}

function hits(placed: { x: number; y: number; hw: number; hh: number }[], x: number, y: number, hw: number, hh: number): boolean {
  for (const prev of placed) {
    if (Math.abs(prev.x - x) < prev.hw + hw + 4 && Math.abs(prev.y - y) < prev.hh + hh + 3) return true
  }
  return false
}
