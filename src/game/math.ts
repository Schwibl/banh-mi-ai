export const CLICK_WINDOW_MS = 1000
export const CLICK_CAP = 64

export function rollingClicks(times: Float64Array, now: number, windowMs = CLICK_WINDOW_MS): number {
  let n = 0
  for (let i = 0; i < times.length; i++) {
    const t = times[i]
    if (t > 0 && now - t <= windowMs && now - t >= 0) n++
  }
  return n
}

export function combinedRate(autoBps: number, clickPower: number, times: Float64Array, now: number): number {
  return autoBps + rollingClicks(times, now) * clickPower
}

export function recordClick(times: Float64Array, head: number, now: number): number {
  times[head] = now
  return (head + 1) % times.length
}

export function progressRatio(rate: number, target: number): number {
  if (target <= 0) return 1
  const p = rate / target
  if (p < 0) return 0
  if (p > 1) return 1
  return p
}

export function destructionRatio(level: number, rate: number, target: number): number {
  void level
  void rate
  void target
  return 0
}

function compactNum(n: number, suffix: string, ru: boolean): string {
  const digits = Math.abs(n) >= 100 ? 0 : 1
  const text = new Intl.NumberFormat(ru ? 'ru' : 'en', { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(n)
  return text + suffix
}

export function formatInt(n: number, lang: string): string {
  const v = Math.floor(n)
  const abs = Math.abs(v)
  const ru = lang === 'ru'
  if (abs >= 1e9) return compactNum(v / 1e9, ru ? ' млрд' : 'B', ru)
  if (abs >= 1e6) return compactNum(v / 1e6, ru ? ' млн' : 'M', ru)
  if (abs >= 1e4) return compactNum(v / 1e3, ru ? ' тыс.' : 'K', ru)
  return new Intl.NumberFormat(ru ? 'ru' : 'en', { maximumFractionDigits: 0 }).format(v)
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  const mm = m < 10 ? '0' + m : String(m)
  const ss = s < 10 ? '0' + s : String(s)
  return mm + ':' + ss
}
