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
  { id: 'rec1', unlock: 1, cost: 90, kind: 'click', unit: -1, value: 2 },
  { id: 'rec2', unlock: 1, cost: 120, kind: 'synergy', unit: -1, value: 1 },
  { id: 'rec3', unlock: 1, cost: 110, kind: 'unit', unit: 1, value: 2 },
  { id: 'rec4', unlock: 2, cost: 19200, kind: 'unit', unit: 1, value: 3 },
  { id: 'rec5', unlock: 2, cost: 28800, kind: 'unit', unit: 2, value: 2 },
  { id: 'rec6', unlock: 2, cost: 39200, kind: 'unit', unit: 3, value: 2 },
  { id: 'rec7', unlock: 3, cost: 180000, kind: 'click', unit: -1, value: 1.5 },
  { id: 'rec8', unlock: 3, cost: 104000, kind: 'unit', unit: 5, value: 2 },
  { id: 'rec9', unlock: 3, cost: 136000, kind: 'synergy', unit: -1, value: 2 },
  { id: 'rec10', unlock: 4, cost: 248000, kind: 'unit', unit: 6, value: 2 },
  { id: 'rec11', unlock: 4, cost: 336000, kind: 'yeast', unit: -1, value: 1 },
  { id: 'rec12', unlock: 4, cost: 440000, kind: 'auto', unit: -1, value: 2 },
  { id: 'rec13', unlock: 5, cost: 720000, kind: 'unit', unit: 7, value: 2 },
  { id: 'rec14', unlock: 5, cost: 960000, kind: 'click', unit: -1, value: 1.6 },
  { id: 'rec15', unlock: 5, cost: 1240000, kind: 'synergy', unit: -1, value: 5 },
  { id: 'rec16', unlock: 6, cost: 11000000, kind: 'unit', unit: 8, value: 2 },
  { id: 'rec17', unlock: 6, cost: 12000000, kind: 'auto', unit: -1, value: 2 },
  { id: 'rec18', unlock: 6, cost: 12000000, kind: 'click', unit: -1, value: 1.6 },
  { id: 'rec19', unlock: 7, cost: 28000000, kind: 'unit', unit: 10, value: 2 },
  { id: 'rec20', unlock: 7, cost: 32000000, kind: 'unit', unit: 9, value: 2 },
  { id: 'rec21', unlock: 8, cost: 48000000, kind: 'auto', unit: -1, value: 2 },
  { id: 'rec22', unlock: 8, cost: 56000000, kind: 'unit', unit: 11, value: 2 },
  { id: 'rec23', unlock: 9, cost: 20000000, kind: 'click', unit: -1, value: 1.5 },
  { id: 'rec24', unlock: 9, cost: 80000000, kind: 'auto', unit: -1, value: 2 },
  { id: 'rec25', unlock: 10, cost: 90000000, kind: 'click', unit: -1, value: 2 },
  { id: 'rec26', unlock: 10, cost: 140000000, kind: 'auto', unit: -1, value: 3 }
]

export function recipeOwned(bits: number, index: number): boolean {
  return ((bits >>> index) & 1) === 1
}

export function recipeActive(bits: number, level: number, index: number): boolean {
  return recipeOwned(bits, index) && RECIPES[index].unlock <= level
}

export const RECIPE_KEEP = 0.92

export function recipeCost(run: { recipes: number; perks: number; keptRecipes: number }, index: number): number {
  const base = RECIPES[index].cost
  if ((run.perks & 4) === 0) return base
  if (!recipeOwned(run.keptRecipes, index) || recipeOwned(run.recipes, index)) return base
  return Math.ceil(base * RECIPE_KEEP)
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
