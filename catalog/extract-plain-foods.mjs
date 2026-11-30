// Pulls the per 100 g values and the published portions for every food in
// plain-foods.json out of the USDA SR Legacy CSV download, and writes
// usda-plain-foods.json. Run it only when plain-foods.json gains a new fdc id.
//
//   node catalog/extract-plain-foods.mjs <path-to>/FoodData_Central_sr_legacy_food_csv_2018-04
//
// The CSV download (public domain) is not committed; the small extracted file is.
import { createReadStream, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { join } from "node:path";

const here = new URL(".", import.meta.url);
const srDir = process.argv[2];
if (!srDir) {
  console.error("usage: node catalog/extract-plain-foods.mjs <sr-legacy-csv-folder>");
  process.exit(1);
}

function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') quoted = false;
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

const csvRows = (file) =>
  readFileSync(join(srDir, file), "utf8").split(/\r?\n/).slice(1).filter(Boolean).map(parseCsvLine);

// SR Legacy nutrient ids -> our column names (same as extract-usda.mjs).
const NUTRIENTS = {
  1008: "kcal",
  1003: "protein_g",
  1005: "carbohydrates_g",
  1004: "fat_g",
  1079: "fiber_g",
  2000: "sugar_g",
  1093: "sodium_mg",
};

const { foods } = JSON.parse(readFileSync(new URL("plain-foods.json", here), "utf8"));
const wanted = new Set(foods.map((f) => String(f.fdc)));

const out = {};
for (const [fdcId, , description] of csvRows("food.csv")) {
  if (!wanted.has(fdcId)) continue;
  out[fdcId] = { description, portions: [] };
  for (const name of Object.values(NUTRIENTS)) out[fdcId][name] = null;
}

const missing = [...wanted].filter((id) => !out[id]);
if (missing.length) {
  console.error(`not in SR Legacy: ${missing.join(", ")}`);
  process.exit(1);
}

const units = Object.fromEntries(csvRows("measure_unit.csv").map(([id, name]) => [id, name]));
for (const [, fdcId, seq, amount, unitId, description, modifier, grams] of csvRows("food_portion.csv")) {
  if (!out[fdcId]) continue;
  // SR Legacy keeps the unit in "modifier" (unit id 9999 = undetermined).
  const unit = unitId === "9999" ? "" : units[unitId] ?? "";
  const label = [amount, unit, modifier || description].filter(Boolean).join(" ").trim();
  out[fdcId].portions.push({ seq: Number(seq), label, g: Number(grams) });
}

const rl = createInterface({ input: createReadStream(join(srDir, "food_nutrient.csv")) });
for await (const line of rl) {
  const [, fdcId, nutrientId, amount] = parseCsvLine(line);
  const name = NUTRIENTS[nutrientId];
  if (name && out[fdcId]) out[fdcId][name] = Number(amount);
}

for (const [id, f] of Object.entries(out)) {
  for (const required of ["kcal", "protein_g", "carbohydrates_g", "fat_g"]) {
    if (f[required] === null) {
      console.error(`${id} ${f.description} has no ${required}`);
      process.exit(1);
    }
  }
  f.portions.sort((a, b) => a.seq - b.seq);
}

const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => Number(a) - Number(b)));
writeFileSync(
  new URL("usda-plain-foods.json", here),
  JSON.stringify({ source: "USDA FoodData Central, SR Legacy (April 2018 release)", per: "100 g", foods: sorted }, null, 2) + "\n",
);
console.log(`wrote ${Object.keys(sorted).length} foods`);
