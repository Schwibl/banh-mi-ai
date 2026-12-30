export function pctNumber(fraction: number): number {
  return Math.round(fraction * 10000) / 100
}

export function pctLabel(fraction: number, ru: boolean): string {
  const n = pctNumber(fraction)
  let text = n.toFixed(2)
  if (text.endsWith('0')) text = text.slice(0, -1)
  if (text.endsWith('0')) text = text.slice(0, -1)
  if (text.endsWith('.')) text = text.slice(0, -1)
  return ru ? text.split('.').join(',') : text
}

export function pctNoun(fraction: number, ru: boolean): string {
  const n = pctNumber(fraction)
  if (!ru) return 'percent'
  if (!Number.isInteger(n)) return 'процента'
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'процент'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'процента'
  return 'процентов'
}
