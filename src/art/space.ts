import { face, starPath } from './face'
import { bread } from './food'

export function star(color = '#FFE99C', happy = false, rot = 0): string {
  return '<path d="' + starPath(42, 23) + '" fill="' + color + '" stroke-width="3.5"/>' + face(0, 3, 0.57, happy, rot)
}

export function sparkle(color = '#FFF8EC', rot = 0): string {
  return '<path d="M0 -18Q4 -4 18 0Q4 4 0 18Q-4 4 -18 0Q-4 -4 0 -18Z" fill="' + color + '" stroke-width="2"/>' + face(0, 1, 0.23, true, rot)
}

export function cloud(rot = 0): string {
  return '<path d="M-70 25C-99 24 -101 -8 -76 -15C-72 -45 -35 -55 -17 -34C5 -65 45 -48 49 -23C83 -29 101 4 83 23Q75 32 58 31H-55Z" fill="#FFF8EC"/>' + face(0, 5, 0.8, true, rot)
}

export function sun(rot = 0): string {
  let s = ''
  for (let i = 0; i < 12; i++) s += '<rect x="-12" y="-111" width="24" height="43" rx="12" transform="rotate(' + i * 30 + ')" fill="#FFE5A0"/>'
  return s + '<circle r="79" fill="#FFE99C"/><circle r="65" fill="#FFF0B5" stroke="none"/>' + face(0, 0, 1.4, true, rot)
}

export function planet(color = '#CDB9EB', ring = false, happy = false, rot = 0): string {
  return (ring ? '<ellipse rx="125" ry="39" transform="rotate(-20)" fill="none" stroke="#4A3728" stroke-width="23"/><ellipse rx="125" ry="39" transform="rotate(-20)" fill="none" stroke="#FFE5B5" stroke-width="16"/>' : '') +
    '<circle r="70" fill="' + color + '"/>' +
    '<circle cx="-35" cy="-35" r="14" fill="#FFF8EC" opacity=".4" stroke="none"/>' +
    face(0, 0, 1.15, happy, rot)
}

export function satellite(rot = 0): string {
  return '<rect x="-112" y="-25" width="65" height="50" rx="10" fill="#C9E8F2"/><rect x="47" y="-25" width="65" height="50" rx="10" fill="#C9E8F2"/>' +
    '<g transform="scale(.57)">' + bread(true, '#F5C982', rot) + '</g>'
}

export function rocket(rot = 0): string {
  return '<path d="M-20 43Q0 105 20 43Z" fill="#FFD58F"/>' +
    '<path d="M-25 5Q-57 24 -48 57L-15 43M25 5Q57 24 48 57L15 43" fill="#F5B8C5"/>' +
    '<path d="M0 -83C-48 -43 -39 20 -28 51H28C39 20 48 -43 0 -83Z" fill="#FFF8EC"/>' +
    '<path d="M0 -83Q-25 -62 -32 -39Q0 -29 32 -39Q25 -62 0 -83Z" fill="#F5B8C5"/>' +
    '<circle cx="0" cy="0" r="27" fill="#C9E8F2"/>' + face(0, 0, 0.65, true, rot)
}

export function city(rot = 0): string {
  return '<rect x="-61" y="-20" width="39" height="65" rx="10" fill="#F5C5CE"/>' +
    '<rect x="24" y="-35" width="40" height="80" rx="10" fill="#CDB9EB"/>' +
    '<rect x="-25" y="-65" width="53" height="111" rx="13" fill="#FFF2D9"/>' +
    face(1, -20, 0.62, true, rot)
}

export function earth(rot = 0, toast = 0): string {
  const land = toast > 0.45 ? '#F5D49B' : '#BDE5A8'
  return '<circle r="226" fill="#B9E2EF" stroke-width="4"/>' +
    '<path d="M-177 -132C-139 -190 -75 -177 -62 -151C-40 -119 -83 -111 -73 -83C-58 -48 -105 -39 -119 -10C-139 20 -126 48 -158 58C-190 65 -184 20 -207 4C-230 -43 -211 -99 -177 -132Z" fill="' + land + '"/>' +
    '<path d="M25 -220C91 -211 153 -174 185 -124C169 -95 132 -112 113 -87C89 -59 61 -79 48 -102C30 -126 -4 -111 -12 -139C-20 -166 31 -173 25 -220Z" fill="' + land + '"/>' +
    '<path d="M100 -40C137 -64 151 -30 181 -35C218 -40 229 13 211 48C190 83 158 77 143 111C126 145 91 139 83 111C73 83 111 65 91 39C72 13 69 -20 100 -40Z" fill="' + land + '"/>' +
    face(-5, -12, 2.25, true, rot)
}

export function ufo(rot = 0): string {
  return '<path d="M-48 -5C-48 -75 48 -75 48 -5Z" fill="#E5F3F5"/>' +
    face(0, -27, 0.65, true, rot) +
    '<ellipse cx="0" cy="5" rx="100" ry="32" fill="#CDB9EB"/>' +
    '<path d="M-65 25Q0 65 65 25" fill="#F5C982"/>'
}

export function ship(rot = 0): string {
  return '<path d="M-70 10H70L50 36H-50Z" fill="#F5C982"/><rect x="-18" y="-28" width="36" height="38" rx="8" fill="#FFF8EC"/>' + face(0, 8, 0.55, true, rot)
}

export function plane(rot = 0): string {
  return '<ellipse rx="70" ry="16" fill="#FFF8EC"/><path d="M-10 -8L10 -40H24L8 -8M-10 8L10 40H24L8 8" fill="#C9E8F2"/>' + face(20, 0, 0.4, true, rot)
}
