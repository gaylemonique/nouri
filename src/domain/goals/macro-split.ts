// Turns a calorie target into gram targets for a given share of energy per
// macro. Protein and carbohydrate give 4 kcal per gram, fat 9.
export type MacroSplit = { protein: number; carbohydrates: number; fat: number };

// Offered as an editable starting point in the goals form, not a recommendation.
export const STARTING_SPLIT: MacroSplit = { protein: 0.25, carbohydrates: 0.5, fat: 0.25 };

export function macroGramsFromCalories(calories: number, split: MacroSplit = STARTING_SPLIT) {
  return {
    protein_g: Math.round((calories * split.protein) / 4),
    carbohydrates_g: Math.round((calories * split.carbohydrates) / 4),
    fat_g: Math.round((calories * split.fat) / 9),
  };
}

// Whole percents of a total that always add up to exactly 100 (largest
// remainder: floor each share, then hand the leftover points to the largest
// fractions). Negative or non-finite values count as 0; no positive total
// gives all zeros.
export function wholePercents(values: number[]): number[] {
  const clean = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const total = clean.reduce((a, v) => a + v, 0);
  if (total <= 0) return values.map(() => 0);
  const exact = clean.map((v) => (v * 100) / total);
  const floors = exact.map(Math.floor);
  let left = 100 - floors.reduce((a, v) => a + v, 0);
  const order = exact.map((v, i) => ({ i, rest: v - floors[i]! })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i]! += 1;
    left -= 1;
  }
  return floors;
}
