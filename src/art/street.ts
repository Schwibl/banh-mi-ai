import { face, shadow } from './face'

export function stool(color = '#F5B8C5', rot = 0): string {
  return shadow(40, 38, 10) + '<circle cx="-29" cy="-27" r="10" fill="' + color + '"/><circle cx="29" cy="-27" r="10" fill="' + color + '"/><circle cx="-29" cy="29" r="10" fill="' + color + '"/><circle cx="29" cy="29" r="10" fill="' + color + '"/>' +
    '<circle r="35" fill="' + color + '"/><circle r="26" fill="none" stroke="#FFF8EC" stroke-width="3" opacity=".7"/>' + face(0, 0, 0.65, true, rot)
}

export function plant(rot = 0): string {
  return shadow(55, 48, 12) +
    [0, 60, 120, 180, 240, 300].map((r, i) => '<ellipse cx="0" cy="-31" rx="21" ry="36" transform="rotate(' + r + ')" fill="' + (i % 2 ? '#A8D69B' : '#BDE5A8') + '"/>').join('') +
    '<circle r="30" fill="#F2C4A8"/>' + face(0, 0, 0.65, false, rot)
}

export function tree(color = '#B5DDA1', rot = 0): string {
  return shadow(70, 62, 15) +
    '<path d="M-65 5C-88 -20 -65 -52 -43 -51C-40 -83 0 -91 17 -69C48 -85 75 -58 69 -35C99 -15 88 24 66 32C65 65 30 77 10 64C-17 85 -48 67 -49 46C-78 46 -88 20 -65 5Z" fill="' + color + '"/>' +
    face(0, 0, 1, true, rot)
}

export function flower(color = '#FFD1DC', rot = 0): string {
  return [0, 72, 144, 216, 288].map((r) => '<circle cx="0" cy="-13" r="12" transform="rotate(' + r + ')" fill="' + color + '" stroke-width="2"/>').join('') +
    '<circle r="15" fill="#FFE99C" stroke-width="2"/>' + face(0, 0, 0.35, true, rot)
}

export function car(color = '#F5B8C5', happy = false, rot = 0): string {
  return shadow(48, 83, 10) +
    '<g fill="#80634F"><rect x="-53" y="-57" width="18" height="36" rx="8"/><rect x="35" y="-57" width="18" height="36" rx="8"/><rect x="-53" y="30" width="18" height="36" rx="8"/><rect x="35" y="30" width="18" height="36" rx="8"/></g>' +
    '<rect x="-43" y="-80" width="86" height="160" rx="32" fill="' + color + '"/>' +
    '<path d="M-32 -37Q0 -46 32 -37L29 -14H-29Z" fill="#E5F3F5"/>' +
    '<path d="M-29 43H29L32 59Q0 66 -32 59Z" fill="#E5F3F5"/>' +
    face(0, 14, 0.85, happy, rot)
}

export function scooter(color = '#B5DDA1', rot = 0): string {
  return shadow(30, 65, 8) +
    '<rect x="-12" y="-65" width="24" height="35" rx="11" fill="#80634F"/><rect x="-12" y="35" width="24" height="34" rx="11" fill="#80634F"/>' +
    '<rect x="-27" y="-48" width="54" height="99" rx="26" fill="' + color + '"/>' +
    '<rect x="-19" y="17" width="38" height="29" rx="12" fill="#FFF2D9"/>' +
    face(0, -10, 0.62, true, rot)
}

export function house(color = '#F5C5CE', dark = '#E9AAB9', happy = false, rot = 0): string {
  return shadow(105, 85, 18) +
    '<rect x="-103" y="-75" width="206" height="163" rx="20" fill="' + dark + '"/>' +
    '<rect x="-103" y="-85" width="206" height="145" rx="20" fill="' + color + '"/>' +
    '<path d="M-91 -15H91" stroke="' + dark + '" stroke-width="5"/>' +
    '<rect x="43" y="-70" width="27" height="32" rx="7" fill="#FFF2D9"/>' +
    '<path d="M-103 43H103V72Q103 88 85 88H-85Q-103 88 -103 72Z" fill="#FFF2D9"/>' +
    face(-5, 7, 1.05, happy, rot)
}

export function tank(color = '#CDB9EB', rot = 0): string {
  return shadow(60, 65, 10) +
    '<rect x="-57" y="-58" width="30" height="119" rx="14" fill="#B8A5A0"/><rect x="27" y="-58" width="30" height="119" rx="14" fill="#B8A5A0"/>' +
    '<rect x="-37" y="-49" width="74" height="103" rx="23" fill="' + color + '"/>' +
    '<rect x="-10" y="-91" width="20" height="65" rx="10" fill="' + color + '"/>' +
    '<circle cx="0" cy="3" r="34" fill="' + color + '"/>' + face(0, 2, 0.72, true, rot)
}

export function bus(color = '#FFE5A0', rot = 0): string {
  return shadow(70, 40, 10) +
    '<rect x="-90" y="-36" width="180" height="72" rx="22" fill="' + color + '"/>' +
    '<rect x="-70" y="-24" width="36" height="28" rx="8" fill="#E5F3F5"/><rect x="-24" y="-24" width="36" height="28" rx="8" fill="#E5F3F5"/><rect x="22" y="-24" width="36" height="28" rx="8" fill="#E5F3F5"/>' +
    face(0, 16, 0.7, true, rot)
}

export function bike(color = '#C9E8F2', rot = 0): string {
  return shadow(40, 22, 8) +
    '<circle cx="-28" cy="10" r="16" fill="none" stroke-width="4"/><circle cx="28" cy="10" r="16" fill="none" stroke-width="4"/>' +
    '<path d="M-28 10L0 -16L28 10M0 -16V10" fill="none"/>' +
    '<circle cx="0" cy="-8" r="16" fill="' + color + '"/>' + face(0, -8, 0.4, true, rot)
}
