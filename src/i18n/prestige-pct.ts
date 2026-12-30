export function pctLabel(fraction: number, ru: boolean): string {
  const n = Math.round(fraction * 1000) / 10
  const text = Number.isInteger(n) ? String(n) : n.toFixed(1)
  return ru ? text.split('.').join(',') : text
}
