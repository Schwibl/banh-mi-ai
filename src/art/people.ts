import { face, shadow } from './face'

export function person(color = '#CDB9EB', skin = '#FFE0BE', hair = '#805B43', happy = false, rot = 0): string {
  return shadow(48, 65, 12) +
    '<path d="M-18 32L-23 65Q-23 78 -10 77L0 48L13 77Q28 80 29 65L20 30" fill="#A9CDE0"/>' +
    '<path d="M-30 -8Q-62 -19 -62 4Q-60 17 -31 22M30 -8Q60 -25 65 -5Q65 8 31 23" fill="' + skin + '"/>' +
    '<rect x="-37" y="-25" width="74" height="77" rx="30" fill="' + color + '"/>' +
    '<circle cx="-35" cy="-34" r="10" fill="' + skin + '"/><circle cx="35" cy="-34" r="10" fill="' + skin + '"/>' +
    '<circle cx="0" cy="-37" r="36" fill="' + skin + '"/>' +
    '<path d="M-35 -40Q-39 -76 -5 -75Q34 -79 36 -42Q20 -45 12 -57Q-4 -43 -35 -40Z" fill="' + hair + '"/>' +
    face(0, -31, 0.72, happy, rot)
}

export function victim(color = '#B9DDF0', skin = '#FFE0BE', rot = 0): string {
  return shadow(100, 55, 15) +
    '<path d="M-55 -22Q-83 -65 -65 -70Q-51 -72 -30 -30M-40 25Q-62 65 -43 70Q-28 70 -10 30M40 -25Q62 -65 78 -54Q88 -43 65 -8M43 24Q70 62 84 49Q91 37 65 8" fill="' + skin + '"/>' +
    '<ellipse cx="-111" cy="-22" rx="22" ry="15" fill="' + color + '"/><ellipse cx="-111" cy="25" rx="22" ry="15" fill="' + color + '"/>' +
    '<path d="M-96 0C-99 -43 -55 -49 0 -46C60 -49 99 -35 99 0C100 39 57 48 0 46C-58 49 -98 38 -96 0Z" fill="#F5C982"/>' +
    '<path d="M-67 -24l12 18m18 -29 10 16m65 -12 12 17" fill="none" stroke="#FFE8B8" stroke-width="9"/>' +
    '<path d="M-91 15Q-65 31 -40 28M45 29Q70 28 89 12" fill="none" stroke="#A8D69B" stroke-width="8"/>' +
    face(0, 0, 0.95, true, rot) +
    '<ellipse cx="0" cy="-67" rx="34" ry="11" fill="none" stroke="#4A3728" stroke-width="10"/>' +
    '<ellipse cx="0" cy="-67" rx="34" ry="11" fill="none" stroke="#FFE99C" stroke-width="5"/>'
}

export function robot(rot = 0): string {
  return shadow(65, 55, 15) +
    '<path d="M-43 0Q-83 -8 -78 -43M43 0Q83 -8 80 -42" fill="none" stroke="#4A3728" stroke-width="17"/>' +
    '<path d="M-43 0Q-83 -8 -78 -43M43 0Q83 -8 80 -42" fill="none" stroke="#CDB9EB" stroke-width="10"/>' +
    '<circle cx="-78" cy="-46" r="13" fill="#FFF2D9"/><circle cx="80" cy="-46" r="13" fill="#FFF2D9"/>' +
    '<path d="M0 -48V-70" /><circle cx="0" cy="-76" r="10" fill="#FFADC0"/>' +
    '<rect x="-52" y="-49" width="104" height="103" rx="30" fill="#CDB9EB"/>' +
    '<rect x="-39" y="-34" width="78" height="57" rx="22" fill="#FFF8EC"/>' +
    face(0, -7, 0.85, false, rot) + '<rect x="-20" y="32" width="40" height="10" rx="5" fill="#E8F8F0" stroke-width="2"/>'
}
