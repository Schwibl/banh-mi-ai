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

export function formatInt(n: number, lang: string): string {
  return new Intl.NumberFormat(lang === 'ru' ? 'ru' : 'en', { maximumFractionDigits: 0 }).format(Math.floor(n))
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  const mm = m < 10 ? '0' + m : String(m)
  const ss = s < 10 ? '0' + s : String(s)
  return mm + ':' + ss
}
