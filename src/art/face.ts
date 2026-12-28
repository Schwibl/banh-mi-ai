export const INK = '#4A3728'

export function face(x = 0, y = 0, s = 1, happy = false, rot = 0): string {
  const eyes = happy
    ? '<path d="M-18 -3Q-13 -12 -8 -3M8 -3Q13 -12 18 -3" fill="none" stroke-width="3.6"/>'
    : '<ellipse cx="-12" cy="-4" rx="3.7" ry="4.8" fill="#4A3728" stroke="none"/><ellipse cx="12" cy="-4" rx="3.7" ry="4.8" fill="#4A3728" stroke="none"/><circle cx="-11" cy="-5.5" r="1.2" fill="#fff" stroke="none"/><circle cx="13" cy="-5.5" r="1.2" fill="#fff" stroke="none"/>'
  const counter = Math.abs(rot) > 40 ? -rot : 0
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + counter + ') scale(' + s + ')">' + eyes +
    '<ellipse cx="-23" cy="6" rx="7.5" ry="4.8" fill="#FFADC0" stroke="none"/><ellipse cx="23" cy="6" rx="7.5" ry="4.8" fill="#FFADC0" stroke="none"/>' +
    '<path d="M-8 5Q0 7 8 5Q7 17 0 17Q-7 17 -8 5Z" fill="#4A3728" stroke-width="2"/><path d="M-4 14Q0 10 4 14Q2 16 0 16Z" fill="#FFADC0" stroke="none"/></g>'
}

export function shadow(rx: number, ry: number, y = 10): string {
  return '<ellipse cx="3" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#4A3728" opacity=".12" stroke="none"/>'
}

export function starPath(R = 40, r = R * 0.5, n = 5): string {
  let d = ''
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n
    const rr = i % 2 ? r : R
    d += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1)
  }
  return d + 'Z'
}

export function wrapSvg(inner: string, view: string): string {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + view + '" stroke="#4A3728" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'
}
