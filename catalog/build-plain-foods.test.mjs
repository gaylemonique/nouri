import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildPlainFoods, toMigration } from "./build-plain-foods.mjs";

const usda = {
  1: {
    description: "Test food",
    kcal: 100, protein_g: 10, carbohydrates_g: 20, fat_g: 5, fiber_g: null, sugar_g: 1, sodium_mg: 50,
    portions: [
      { seq: 1, label: "1 cup", g: 150 },
      { seq: 2, label: "1 tbsp", g: 9.5 },
    ],
  },
};
const food = (over = {}) => ({ fdc: 1, name: "Test food", category: "vegetables", aliases: ["pagkain"], servings: [{ seq: 2, name: "1 tbsp" }, { seq: 1, name: "1 cup" }], ...over });

test("keeps USDA values and portion weights, first serving is the default", () => {
  const [row] = buildPlainFoods([food()], usda);
  assert.equal(row.per100.kcal, 100);
  assert.equal(row.per100.fiber_g, null);
  assert.deepEqual(row.servings.map((s) => [s.name, s.g, s.isDefault]), [["1 tbsp", 9.5, true], ["1 cup", 150, false]]);
});

test("drops blank, duplicate and same-as-name aliases", () => {
  const [row] = buildPlainFoods([food({ aliases: ["pagkain", " pagkain ", "", "test food"] })], usda);
  assert.deepEqual(row.aliases, ["pagkain"]);
});

test("rejects bad input instead of guessing", () => {
  assert.throws(() => buildPlainFoods([food({ servings: [{ seq: 9, name: "1 bowl" }] })], usda), /no portion seq 9/);
  assert.throws(() => buildPlainFoods([food({ category: "breads" })], usda), /unknown category/);
  assert.throws(() => buildPlainFoods([food(), food()], usda), /listed twice/);
  assert.throws(() => buildPlainFoods([food({ fdc: 2 })], usda), /missing from usda-plain-foods/);
  assert.throws(() => buildPlainFoods([food({ servings: [] })], usda), /at least one serving/);
});

test("SQL escapes quotes and writes null", () => {
  const sql = toMigration(buildPlainFoods([food({ name: "Kid's food" })], usda));
  assert.match(sql, /'Kid''s food'/);
  assert.match(sql, /\('1', 'Kid''s food', 'vegetables', 100, 10, 20, 5, null, 1, 50\)/);
});

test("the real catalog list builds", () => {
  const { foods: list } = JSON.parse(readFileSync(new URL("plain-foods.json", import.meta.url), "utf8"));
  const { foods: real } = JSON.parse(readFileSync(new URL("usda-plain-foods.json", import.meta.url), "utf8"));
  const rows = buildPlainFoods(list, real);
  assert.equal(rows.length, list.length);
  // Spot check against the published SR Legacy record for white bread (fdc 174924).
  const bread = rows.find((r) => r.fdc === "174924");
  assert.equal(bread.per100.kcal, 266);
  assert.equal(bread.servings[0].g, 29);
});
