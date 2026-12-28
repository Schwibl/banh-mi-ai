import { wrapSvg } from './face'

export function coverArt(win: boolean): string {
  let s = ''
  if (win) {
    s += '<rect width="600" height="500" fill="#EDE3FA" stroke="none"/>'
    s += '<ellipse cx="300" cy="250" rx="260" ry="200" fill="#F8E5ED" stroke="none"/>'
  } else {
    s += '<circle cx="300" cy="250" r="215" fill="#FFF2D9" stroke="none"/>'
    s += '<circle cx="300" cy="250" r="175" fill="#FFE8BE" stroke="none"/>'
  }
  s += '<g transform="translate(300 250) rotate(-18)">'
  s += '<ellipse cx="0" cy="8" rx="120" ry="48" fill="#F5C982"/>'
  s += '<ellipse cx="0" cy="0" rx="108" ry="40" fill="#FFEBC0"/>'
  s += '<path d="M-70 -8Q0 18 70 -8" fill="none" stroke="#BDE5A8" stroke-width="10"/>'
  s += '<circle cx="-18" cy="-6" r="4" fill="#4A3728" stroke="none"/>'
  s += '<circle cx="18" cy="-6" r="4" fill="#4A3728" stroke="none"/>'
  s += '<path d="M-12 10Q0 20 12 10" fill="none"/>'
  s += '</g>'
  s += '<g transform="translate(85 110)"><path d="M0 -22L6 -6L22 0L6 6L0 22L-6 6L-22 0L-6 -6Z" fill="#FFE99C"/></g>'
  s += win
    ? '<g transform="translate(520 100)"><circle r="28" fill="#CDB9EB"/><circle cx="-8" cy="-4" r="3" fill="#4A3728" stroke="none"/><circle cx="8" cy="-4" r="3" fill="#4A3728" stroke="none"/></g>'
    : '<g transform="translate(520 400)"><rect x="-28" y="-8" width="56" height="28" rx="8" fill="#E8BE8D"/><path d="M-30 -18H30L34 0H-34Z" fill="#F5B8C5"/></g>'
  return wrapSvg(s, '0 0 600 500').replace('<svg ', '<svg class="cover-art" aria-hidden="true" ')
}

export function logoArt(): string {
  return wrapSvg('<ellipse rx="70" ry="28" fill="#F5C982"/><circle cx="-12" cy="-4" r="3" fill="#4A3728" stroke="none"/><circle cx="12" cy="-4" r="3" fill="#4A3728" stroke="none"/><path d="M-10 8Q0 16 10 8" fill="none"/>', '-90 -50 180 100')
}

export function breadIcon(): string {
  return wrapSvg('<ellipse rx="70" ry="28" fill="#F5C982"/><path d="M-40 -4Q0 12 40 -4" fill="none" stroke="#BDE5A8" stroke-width="8"/>', '-90 -50 180 100')
}
