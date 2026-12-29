export const K_BAGUETTE = 51
export const K_PATE = 52
export const K_CHALUA = 53
export const K_DOCHUA = 54
export const K_CILANTRO = 55
export const K_EGG = 56
export const K_PORK = 57
export const K_CHILI = 58
export const K_MAYO = 59

export const FOOD_KINDS = [K_BAGUETTE, K_PATE, K_CHALUA, K_DOCHUA, K_CILANTRO, K_EGG, K_PORK, K_CHILI, K_MAYO] as const

export const TABLE_SPOTS = [
  628, 348, 662, 342, 698, 346, 734, 340, 770, 348, 806, 356,
  616, 378, 650, 386, 688, 394, 724, 388, 760, 382, 796, 390,
  632, 416, 668, 424, 704, 418, 740, 426, 776, 420, 812, 414,
  644, 446, 682, 452, 720, 448, 758, 454, 794, 444
] as const

export function foodKind(n: number): number {
  return FOOD_KINDS[Math.abs(n) % FOOD_KINDS.length]
}

export function onTable(x: number, y: number): boolean {
  return x >= 600 && x <= 830 && y >= 330 && y <= 462
}
