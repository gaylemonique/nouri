# Food catalog sources

How the numbers in `public.foods` are produced, so anyone can check or redo them.

## Where values come from

| Source | Rows | `verification_status` | `source_ref` |
| --- | --- | --- | --- |
| USDA FoodData Central, SR Legacy | plain foods (`plain-foods.json`, plus the first 10 in `20261121090300_reference_foods_usda.sql`) | `verified` | `fdc:<id>` |
| Recipe estimate from USDA ingredients | Filipino dishes | `estimated` | `recipe:<id>` in `recipes.json` |

USDA data is public domain. DOST-FNRI's Philippine Food Composition Tables would be the better source for Filipino dishes, but the licence for using them in an app has not been confirmed. Until FNRI grants permission, no FNRI values go in.

## Plain foods

`plain-foods.json` lists each food by FDC id with the name people see, a category, Tagalog and other aliases, and the servings to offer. Values per 100 g go in exactly as USDA publishes them. Servings name a USDA portion by its `seq_num` in `food_portion.csv`, so every gram weight is USDA's; the display name can be clearer ("1/2 cup" instead of "0.5 cup"). The first serving is the default.

Leave out portions that would mislead here, such as US can and bottle sizes (a US sardine can is 370 g; common local cans are much smaller). People can always log by grams. A nutrient USDA does not publish for a food stays `null`. Aliases are generic names only, never brands.

## Recipe method

For each dish in `recipes.json`:

1. List every ingredient by raw, edible weight in grams with its SR Legacy FDC id. Bones, shells and peels are left out.
2. Add up each nutrient: grams × value per 100 g / 100.
3. If the dish pours off rendered fat, subtract `fat_removed_g` from fat and 9 kcal per gram from energy.
4. For deep-fried dishes, count only the oil the food absorbs, listed as its own ingredient.
5. Divide by `yield_g`, the weight of the finished dish, and scale to 100 g.

Water changes during cooking only change `yield_g`. Nutrient losses from heat (vitamins) are not modelled. Energy and macros barely change, and vitamins are not tracked.

Fiber and sugar: some USDA ingredients have no published value. If those ingredients hold more than 5% of the dish's carbohydrate, the dish's fiber or sugar is left `null` instead of understated. Sodium is `null` if any ingredient lacks a sodium value.

Servings come from the recipe itself: `1 serving` is yield ÷ servings, `1 piece` is yield ÷ pieces, and soups and porridges also get `1 cup` = 237 g (assumes a density of about 1 g/ml).

## Substitutions

USDA has no entry for some Filipino ingredients. Each one is named in the recipe's ingredient note:

| Ingredient | Used instead |
| --- | --- |
| Kangkong | Raw spinach |
| Oxtail | Boneless beef short rib, lean and fat |
| Bone marrow (bulalo) | Beef separable fat |
| Pork maskara (sisig) | Pork ears |
| Saba banana | Ripe plantain |
| Tablea | Unsweetened cocoa powder |
| Bagoong (alamang) | Fish sauce, same weight, for its salt |
| Calamansi juice | Lime juice |
| Kalabasa | Pumpkin |
| Annatto oil (inasal) | Plain cooking oil |
| Gabi leaves, dried | Fresh taro leaves, weighed as fresh |

## Regenerating

Both pipelines need the SR Legacy CSV download only when a new FDC id is added; the small extracted JSON files are committed.

```bash
# download FoodData_Central_sr_legacy_food_csv_2018-04.zip from fdc.nal.usda.gov and unzip it first

# plain foods
node catalog/extract-plain-foods.mjs <path>/FoodData_Central_sr_legacy_food_csv_2018-04
node catalog/build-plain-foods.mjs                                   # review the summary
node catalog/build-plain-foods.mjs supabase/migrations/<timestamp>_<name>.sql

# recipes
node catalog/extract-usda.mjs <path>/FoodData_Central_sr_legacy_food_csv_2018-04
node catalog/build-recipe-foods.mjs                                  # review the table
node catalog/build-recipe-foods.mjs supabase/migrations/<timestamp>_<name>.sql

# tests for both
node --test "catalog/*.test.mjs"
```

The recipe migration only contains dishes no earlier migration inserted, so each batch of recipes gets its own small migration. The plain-food generator writes every food in `plain-foods.json`; inserts skip foods that already exist (`on conflict do nothing`), so a new batch can go in the same file or a new one.

Changing a food or recipe that is already in the database needs a migration that updates the row (and, for a recipe, a version bump in `recipes.json`). Entries already logged keep their old values either way.

## Not covered yet

- Halo-halo, leche flan, ube halaya, kakanin beyond puto and bibingka: too many components without USDA equivalents.
- Packaged and restaurant foods (Jollibee and others): need brand-published data, and Open Food Facts is under ODbL, which requires share-alike for the database.
- Condiments eaten on the side, such as bagoong, are not in any dish total.
