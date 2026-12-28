import { face, shadow } from './face'

export function jar(rot = 0): string {
  return shadow(48, 43, 13) +
    '<rect x="-43" y="-34" width="86" height="83" rx="27" fill="#D9A77E"/>' +
    '<ellipse cx="0" cy="-27" rx="44" ry="25" fill="#F5D6B3"/>' +
    '<path d="M-43 -29Q-45 -52 0 -53Q45 -52 43 -28Q35 -13 0 -12Q-36 -13 -43 -29Z" fill="#F5B8C5"/>' +
    '<path d="M-25 -48L-27 -18M0 -52V-13M25 -47L27 -18M-39 -35Q0 -25 40 -35" fill="none" stroke="#FFF8EC" stroke-width="6"/>' +
    '<rect x="-32" y="-9" width="64" height="49" rx="17" fill="#FFF8EC" stroke-width="2.5"/>' + face(0, 14, 0.7, false, rot)
}

export function board(rot = 0): string {
  return shadow(190, 125, 18) +
    '<rect x="145" y="-34" width="91" height="68" rx="30" fill="#E8BE8D"/>' +
    '<circle cx="204" cy="0" r="12" fill="#FFF8EC"/>' +
    '<rect x="-190" y="-132" width="365" height="264" rx="48" fill="#DDB184"/>' +
    '<rect x="-190" y="-140" width="365" height="260" rx="48" fill="#F2D2A5"/>' +
    '<rect x="-171" y="-121" width="327" height="222" rx="35" fill="none" stroke="#E2B987" stroke-width="3"/>' +
    face(-139, 76, 0.48, true, rot)
}

export function bowl(color = '#C9E8F2', carrots = false, rot = 0): string {
  const bits = carrots
    ? '<path d="M-25 -15l30 -12m-8 29 30 -17m-43 29 26 -3m-8 16 30 -10m-2 -35 9 -8" stroke="#F3AD78" stroke-width="9"/>'
    : [[-17, -15], [14, -18], [0, 2], [-21, 15], [22, 13]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#B5DDA1" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="7" fill="#E0F3C8" stroke="none"/>').join('')
  return shadow(55, 49, 10) + '<circle r="54" fill="' + color + '"/>' + '<circle r="41" fill="#FFF8EC" stroke-width="2.5"/>' + bits +
    '<ellipse cx="0" cy="39" rx="29" ry="20" fill="' + color + '" stroke="none"/>' + face(0, 38, 0.55, false, rot)
}

export function knife(rot = 0): string {
  return shadow(25, 100, 8) +
    '<path d="M-17 15V-77Q-15 -105 4 -91Q29 -65 22 15Z" fill="#E5EDF0"/>' +
    '<path d="M-5 -65V-5" stroke="#fff" stroke-width="6"/>' +
    '<rect x="-15" y="15" width="32" height="77" rx="15" fill="#CDB9EB"/>' +
    '<circle cx="1" cy="75" r="4" fill="#FFF8EC" stroke="none"/>' + face(3, -30, 0.43, false, rot)
}

export function stove(rot = 0): string {
  return shadow(85, 75, 12) +
    '<rect x="-83" y="-76" width="166" height="153" rx="25" fill="#D5EAF0"/>' +
    '<rect x="-83" y="-76" width="166" height="139" rx="25" fill="#E5F3F5"/>' +
    '<circle cx="-36" cy="-25" r="29" fill="#C4DCE2"/><circle cx="36" cy="-25" r="29" fill="#C4DCE2"/>' +
    '<circle cx="-35" cy="-25" r="36" fill="#F5B8C5"/><circle cx="-35" cy="-25" r="27" fill="#FFF2D9" stroke-width="2"/>' +
    '<circle cx="-34" cy="-25" r="10" fill="#FFD978" stroke="none"/>' +
    '<circle cx="38" cy="-23" r="29" fill="#CDB9EB"/><circle cx="38" cy="-23" r="20" fill="#E8DDF8" stroke-width="2"/>' +
    face(0, 35, 0.7, true, rot)
}

export function stand(rot = 0): string {
  let s = shadow(95, 75, 15) + '<rect x="-88" y="-55" width="176" height="125" rx="20" fill="#E8BE8D"/>' +
    '<rect x="-78" y="5" width="156" height="54" rx="12" fill="#FFF2D9"/>'
  s += '<circle cx="48" cy="29" r="15" fill="#B5DDA1"/>'
  s += '<path d="M-91 -65H91L101 0H-101Z" fill="#FFF8EC"/>'
  for (let i = 0; i < 6; i++) {
    const x = -91 + i * 182 / 6
    const xb = -101 + i * 202 / 6
    s += '<path d="M' + x + ' -65h' + (182 / 6) + 'L' + (xb + 202 / 6) + ' 0h-' + (202 / 6) + 'Z" fill="' + (i % 2 ? '#FFF8EC' : '#F5B8C5') + '" stroke-width="2"/>'
  }
  s += '<ellipse cx="0" cy="-31" rx="39" ry="27" fill="#FFF8EC" stroke-width="2.5"/>' + face(0, -32, 0.72, true, rot)
  return s
}
