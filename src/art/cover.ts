import { wrapSvg } from './face'
import { banhmi, bread, cilantro } from './food'
import { flower } from './street'
import { planet, star } from './space'

export function coverArt(win: boolean): string {
  let s = ''
  if (win) {
    s += '<rect width="600" height="500" fill="#EDE3FA" stroke="none"/>'
    s += '<ellipse cx="300" cy="250" rx="260" ry="200" fill="#F8E5ED" stroke="none"/>'
  } else {
    s += '<circle cx="300" cy="250" r="215" fill="#FFF2D9" stroke="none"/>'
    s += '<circle cx="300" cy="250" r="175" fill="#FFE8BE" stroke="none"/>'
  }
  s += '<g transform="translate(300 250) rotate(-18) scale(1.65)">' + banhmi(true) + '</g>'
  s += '<g transform="translate(85 110)">' + star('#FFE99C', true) + '</g>'
  s += '<g transform="translate(520 100)">' + (win ? star('#FFE99C', true) : cilantro()) + '</g>'
  s += '<g transform="translate(85 420) scale(.48)">' + bread(true) + '</g>'
  s += '<g transform="translate(520 400)">' + (win ? planet('#CDB9EB', true, true) : flower()) + '</g>'
  return wrapSvg(s, '0 0 600 500').replace('<svg ', '<svg class="cover-art" aria-hidden="true" ')
}

export function logoArt(): string {
  return wrapSvg(banhmi(true), '-150 -90 300 180')
}

export function breadIcon(): string {
  return wrapSvg(bread(true), '-140 -80 280 160')
}
