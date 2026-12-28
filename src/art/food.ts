import { face, shadow } from './face'

export function bread(happy = false, color = '#F5C982', rot = 0): string {
  return shadow(110, 43, 12) +
    '<path d="M-112 0C-116 -37 -73 -49 -20 -46C40 -52 96 -43 110 -20C122 0 114 29 94 38C48 54 -57 52 -96 35C-109 28 -113 16 -112 0Z" fill="#E9B16B"/>' +
    '<path d="M-110 -4C-111 -39 -70 -49 -20 -46C40 -51 94 -43 108 -22C117 -4 108 20 89 28C43 43 -55 42 -94 27C-106 21 -110 10 -110 -4Z" fill="' + color + '"/>' +
    '<path d="M-76 -27Q-65 -15 -69 -3M-43 -34Q-31 -23 -35 -12M65 -32Q76 -21 72 -9M91 -20Q99 -10 94 -2" fill="none" stroke="#FFE8B8" stroke-width="10"/>' +
    '<path d="M-91 12Q-84 20 -74 22" fill="none" stroke="#FFE8B8" stroke-width="5"/>' +
    face(10, 0, 0.95, happy, rot)
}

export function banhmi(happy = true, rot = 0): string {
  let lettuce = ''
  for (let i = 0; i < 12; i++) {
    const x = -99 + i * 18
    lettuce += '<ellipse cx="' + x + '" cy="' + (-39 + Math.abs(x) * 0.06) + '" rx="17" ry="13" fill="#B9DFA0" stroke-width="2.5"/>'
  }
  for (let i = 0; i < 12; i++) {
    const x = -99 + i * 18
    lettuce += '<ellipse cx="' + x + '" cy="' + (39 - Math.abs(x) * 0.06) + '" rx="17" ry="13" fill="#B9DFA0" stroke-width="2.5"/>'
  }
  lettuce += '<ellipse cx="-111" cy="0" rx="14" ry="24" fill="#B9DFA0" stroke-width="2.5"/><ellipse cx="111" cy="0" rx="14" ry="24" fill="#B9DFA0" stroke-width="2.5"/>'
  return shadow(120, 52, 15) +
    '<path d="M-116 4C-120 -48 -65 -58 0 -55C72 -59 120 -43 120 3C122 53 65 61 0 59C-72 62 -119 48 -116 4Z" fill="#E8AC62"/>' +
    lettuce +
    '<path d="M-106 -2C-108 -39 -62 -46 0 -44C65 -47 108 -35 108 -1C110 37 63 45 0 44C-66 46 -108 35 -106 -2Z" fill="#FFEBC0"/>' +
    [-78, -52].map((x, i) => '<g transform="translate(' + x + ' ' + (i ? -15 : 12) + ')"><circle r="17" fill="#A9D59A" stroke-width="2.3"/><circle r="11" fill="#DDF2C4" stroke="none"/></g>').join('') +
    '<path d="M-77 -22l22 -8M-55 27l24 -7M-83 32l15 2" stroke="#F2A56F" stroke-width="8"/>' +
    '<g transform="translate(65 -13)"><circle r="19" fill="#F4A59A" stroke-width="2.4"/><path d="M-8 -4q8 -10 15 0q-2 10 -9 8z" fill="#FFD0B5" stroke="none"/></g>' +
    '<g transform="translate(77 17)"><circle r="15" fill="#A9D59A" stroke-width="2.3"/><circle r="9" fill="#DDF2C4" stroke="none"/></g>' +
    '<path d="M43 25q10 -10 19 -2M48 -29q12 -6 22 -3M-28 -30q12 -5 25 -3" fill="none" stroke="#F2A56F" stroke-width="7"/>' +
    '<path d="M-29 27q-8 -17 6 -17q4 -13 13 -2q13 0 7 12q-8 12 -26 7z" fill="#8FC68D" stroke-width="2"/>' +
    face(0, -1, 1.08, happy, rot)
}

export function cilantro(rot = 0): string {
  return shadow(40, 25, 10) +
    '<path d="M0 32Q-2 0 -25 -25M0 20Q5 -10 25 -30M0 12L-35 0M0 8L36 -2M0 0V-39" fill="none" stroke="#5E9D69" stroke-width="5"/>' +
    [[-27, -25, -35], [25, -29, 35], [-35, 0, -70], [35, -2, 65], [0, -40, 0]].map(([x, y, r]) => '<path transform="translate(' + x + ' ' + y + ') rotate(' + r + ')" d="M0 17C-22 18 -25 2 -15 -3C-24 -18 -8 -25 0 -15C10 -28 25 -16 16 -4C29 5 18 20 0 17Z" fill="#A8D69B" stroke-width="2.6"/>').join('') +
    '<ellipse cx="0" cy="8" rx="25" ry="22" fill="#BDE5A8" stroke-width="2.6"/>' + face(0, 7, 0.48, true, rot)
}

export function crumb(rot = 0): string {
  return '<ellipse rx="12" ry="9" fill="#F2D2A5" stroke-width="2"/>' + face(0, 0, 0.23, true, rot)
}

export function crater(): string {
  return '<ellipse rx="54" ry="28" fill="#F2D2A5"/><ellipse rx="34" ry="16" fill="#E8AC62"/>' + face(0, 0, 0.55, true)
}
