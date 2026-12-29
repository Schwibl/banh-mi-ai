export type RecipeKind = 'click' | 'auto' | 'unit' | 'synergy' | 'yeast'

export type RecipeDef = {
  id: string
  unlock: number
  cost: number
  kind: RecipeKind
  unit: number
  value: number
}

export const RECIPES: RecipeDef[] = [
  { id: 'r1', unlock: 1, cost: 3600, kind: 'click', unit: -1, value: 2 },
  { id: 'r2', unlock: 1, cost: 5600, kind: 'synergy', unit: -1, value: 1 },
  { id: 'r3', unlock: 1, cost: 8000, kind: 'unit', unit: 1, value: 2 },
  { id: 'r4', unlock: 2, cost: 19200, kind: 'unit', unit: 1, value: 3 },
  { id: 'r5', unlock: 2, cost: 28800, kind: 'unit', unit: 2, value: 2 },
  { id: 'r6', unlock: 2, cost: 39200, kind: 'unit', unit: 3, value: 2 },
  { id: 'r7', unlock: 3, cost: 72000, kind: 'click', unit: -1, value: 2 },
  { id: 'r8', unlock: 3, cost: 104000, kind: 'unit', unit: 5, value: 2 },
  { id: 'r9', unlock: 3, cost: 136000, kind: 'synergy', unit: -1, value: 2 },
  { id: 'r10', unlock: 4, cost: 248000, kind: 'unit', unit: 6, value: 2 },
  { id: 'r11', unlock: 4, cost: 336000, kind: 'yeast', unit: -1, value: 1 },
  { id: 'r12', unlock: 4, cost: 440000, kind: 'auto', unit: -1, value: 2 },
  { id: 'r13', unlock: 5, cost: 720000, kind: 'unit', unit: 7, value: 2 },
  { id: 'r14', unlock: 5, cost: 960000, kind: 'click', unit: -1, value: 2 },
  { id: 'r15', unlock: 5, cost: 1240000, kind: 'synergy', unit: -1, value: 5 },
  { id: 'r16', unlock: 6, cost: 1840000, kind: 'unit', unit: 8, value: 2 },
  { id: 'r17', unlock: 6, cost: 2400000, kind: 'auto', unit: -1, value: 2 },
  { id: 'r18', unlock: 6, cost: 3040000, kind: 'click', unit: -1, value: 2 },
  { id: 'r19', unlock: 7, cost: 4400000, kind: 'unit', unit: 10, value: 2 },
  { id: 'r20', unlock: 7, cost: 5600000, kind: 'unit', unit: 9, value: 2 },
  { id: 'r21', unlock: 8, cost: 8000000, kind: 'auto', unit: -1, value: 2 },
  { id: 'r22', unlock: 8, cost: 10400000, kind: 'unit', unit: 11, value: 2 },
  { id: 'r23', unlock: 9, cost: 14400000, kind: 'click', unit: -1, value: 2 },
  { id: 'r24', unlock: 9, cost: 18400000, kind: 'auto', unit: -1, value: 2 },
  { id: 'r25', unlock: 10, cost: 25600000, kind: 'click', unit: -1, value: 3 },
  { id: 'r26', unlock: 10, cost: 32800000, kind: 'auto', unit: -1, value: 3 }
]

export function recipeOwned(bits: number, index: number): boolean {
  return ((bits >>> index) & 1) === 1
}

export function grantRecipe(bits: number, index: number): number {
  return bits | (1 << index)
}

export function recipeCount(bits: number): number {
  let n = 0
  let b = bits >>> 0
  while (b) {
    n += b & 1
    b >>>= 1
  }
  return n
}

export function unlockedRecipes(level: number): number[] {
  const out: number[] = []
  for (let i = 0; i < RECIPES.length; i++) if (RECIPES[i].unlock <= level) out.push(i)
  return out
}
