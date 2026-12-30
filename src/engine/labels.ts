import { worldToScreen } from '../game/camera'
import type { World } from '../game/world'
import type { Lang } from '../i18n'
import { labelHome, pinWorld, settleMap2, stickMap2 } from './label-fit'
import { notesUp } from './label-park'
import { MARKS } from './marks'

export { MARKS }

const MAP2 = MARKS.filter((mark) => mark.map === 2)
let memoKey = '', memoHold = '', memoWait = 0
let memoPlaced: { x: number; y: number; hw: number; hh: number; lines: string[]; sub?: string; lineH: number; bot: number; rot: number; scale: number; top: number; baseHw?: number; baseHh?: number; ax?: number; ay?: number; wx?: number; wy?: number; awx?: number; awy?: number }[] | null = null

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
  const hold = w.mapId + ',' + w.level + ',' + lang + ',' + cssW + ',' + cssH + ',' + notesUp()
  const key = hold + ',' + w.camX + ',' + w.camY + ',' + w.camW + ',' + w.camH + ',' + w.fit
  const fontsReady = typeof document === 'undefined' || !document.fonts || document.fonts.check(ctx.font)
  if (w.mapId === 2 && fontsReady && memoPlaced && memoHold === hold) {
    if (memoKey !== key) {
      stickMap2(memoPlaced, w, cssW, cssH)
      memoKey = key
      memoWait = 1
      drawPlaced(ctx, memoPlaced, narrow)
      ctx.restore()
      return
    }
    if (!memoWait) { drawPlaced(ctx, memoPlaced, narrow); ctx.restore(); return }
  }
  const placed: { x: number; y: number; hw: number; hh: number; lines: string[]; sub?: string; lineH: number; bot: number; rot: number; scale: number; top: number; baseHw?: number; baseHh?: number; ax?: number; ay?: number; wx?: number; wy?: number; awx?: number; awy?: number }[] = []
  const maxW = Math.max(40, cssW - 16)
  for (const mark of MARKS) {
    if (mark.map !== w.mapId) continue
    if (w.level === 7 && mark.en === 'JUPITER') continue
    if (w.level === 7 && cssW > 599 && mark.en === 'SATURN') continue
    const home = w.mapId === 2 ? labelHome(mark, cssW) : mark
    const p = worldToScreen(w, home.x, home.y, cssW, cssH)
    if (p.x < -40 || p.y < -40 || p.x > cssW + 40 || p.y > cssH + 40) continue
    const text = lang === 'ru' ? mark.ru : mark.en
    const sub = lang === 'ru' ? mark.subRu : mark.subEn
    const island = text === 'Quần đảo Hoàng Sa' || text === 'Quần đảo Trường Sa'
    const city = text === 'HO CHI MINH CITY' || text === 'ХОШИМИН'
    const wrapW = island && (cssW <= 1280 || text.includes('Trường')) ? Math.min(maxW, narrow ? 72 : 96) : city ? Math.min(maxW, narrow ? 70 : 86) : Math.min(maxW, cssW - 16)
    const lines = wrapLines(ctx, text, wrapW)
    let textW = 0
    for (const line of lines) textW = Math.max(textW, ctx.measureText(line).width)
    if (sub) textW = Math.max(textW, ctx.measureText(sub).width)
    const hw = Math.min(maxW / 2, textW / 2 + 8)
    const lineH = narrow ? 13 : 16
    const hh = (lines.length * lineH) / 2 + (sub ? (narrow ? 10 : 12) : 2)
    const bot = narrow ? 90 : 8, top = narrow ? 4 : 84
    const x0 = Math.max(hw + 4, Math.min(cssW - hw - 4, p.x))
    const y0 = Math.max(hh + top, Math.min(cssH - hh - bot, p.y))
    let x = x0
    let y = y0
    if (w.mapId === 2) {
      placed.push({ x: p.x, y: p.y, hw, hh, lines, sub, lineH, bot, rot: 0, scale: 1, top, baseHw: hw, baseHh: hh })
      continue
    }
    const spots = narrow
      ? [[0, 0], [0, 16], [0, -16], [22, 0], [-22, 0], [0, 32], [0, -32], [28, 18], [-28, 18], [28, -18], [-28, -18], [0, 48], [0, -48], [44, 0], [-44, 0], [0, 64], [-56, 24], [56, 24]]
      : [[0, 0], [0, 18], [0, -18], [24, 0], [-24, 0], [0, 34], [0, -34], [28, 16], [-28, 16], [28, -16], [-28, -16], [0, 50], [42, 0], [-42, 0], [0, -50]]
    const drift = narrow ? 28 : 36
    let placedOk = false
    for (const spot of spots) {
      const nx = Math.max(hw + 4, Math.min(cssW - hw - 4, x0 + spot[0]))
      const ny = Math.max(hh + top, Math.min(cssH - hh - bot, y0 + spot[1]))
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
        const ny = Math.max(hh + top, Math.min(cssH - hh - bot, y0 + step * (narrow ? 14 : 16)))
        if (!hits(placed, x, ny, hw, hh)) {
          y = ny
          break
        }
      }
    }
    placed.push({ x, y, hw, hh, lines, sub, lineH, bot, rot: 0, scale: 1, top })
  }
  if (w.mapId === 2) settleMap2(placed, MAP2, w, cssW, cssH)
  else separate(placed, cssW, cssH)
  if (w.mapId === 2 && fontsReady) {
    pinWorld(placed, w, cssW, cssH)
    memoHold = hold
    memoKey = key
    memoWait = 0
    memoPlaced = placed

  }
  drawPlaced(ctx, placed, narrow)
  ctx.restore()
}

function drawPlaced(ctx: CanvasRenderingContext2D, placed: { x: number; y: number; hw: number; hh: number; lines: string[]; sub?: string; lineH: number; rot: number; scale: number; ax?: number; ay?: number }[], narrow: boolean): void {
  for (const item of placed) {
    ctx.save()
    if (item.scale !== 1) ctx.font = '800 12px Nunito, "Noto Sans", "Segoe UI", sans-serif'
    if (item.ax != null && item.ay != null && typeof ctx.beginPath === 'function') {
      if (typeof ctx.moveTo === 'function' && typeof ctx.lineTo === 'function' && typeof ctx.stroke === 'function') {
        ctx.beginPath(); ctx.moveTo(item.x, item.y); ctx.lineTo(item.ax, item.ay)
        ctx.strokeStyle = '#4A3728'; ctx.lineWidth = 1.6; ctx.stroke()
        ctx.strokeStyle = '#FFF8EC'; ctx.lineWidth = 4
      }
      ctx.beginPath()
      ctx.arc(item.ax, item.ay, 3.2, 0, Math.PI * 2)
      ctx.fillStyle = '#4A3728'
      ctx.fill()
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
}

function separate(placed: { x: number; y: number; hw: number; hh: number; bot: number; top: number }[], cssW: number, cssH: number): void {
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

function clampLabel(item: { x: number; y: number; hw: number; hh: number; bot: number; top: number }, cssW: number, cssH: number): void {
  item.x = Math.max(item.hw + 4, Math.min(cssW - item.hw - 4, item.x))
  item.y = Math.max(item.hh + item.top, Math.min(cssH - item.hh - item.bot, item.y))
}

function hits(placed: { x: number; y: number; hw: number; hh: number }[], x: number, y: number, hw: number, hh: number): boolean {
  for (const prev of placed) {
    if (Math.abs(prev.x - x) < prev.hw + hw + 4 && Math.abs(prev.y - y) < prev.hh + hh + 3) return true
  }
  return false
}
