import { getSupabase } from "@/infrastructure/supabase/client";
import { FOOD_SELECT, toCatalogFood, type CatalogFood, type FoodRow } from "./food-repository";

// Saved foods, newest first, with servings so they open straight in the food
// sheet. RLS limits every call to the caller's own rows.
export async function fetchFavoriteFoods(userId: string): Promise<CatalogFood[]> {
  const { data, error } = await getSupabase()
    .from("food_favorites")
    .select(`created_at, foods(${FOOD_SELECT})`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as { foods: FoodRow | null }[])
    .filter((row): row is { foods: FoodRow } => row.foods !== null)
    .map((row) => toCatalogFood(row.foods));
}

// Saving a food twice is not an error: the unique (user_id, food_id)
// constraint answers 23505, which means it is already saved.
export async function addFavorite(userId: string, foodId: string): Promise<void> {
  const { error } = await getSupabase().from("food_favorites").insert({ user_id: userId, food_id: foodId });
  if (error && error.code !== "23505") throw error;
}

export async function removeFavorite(userId: string, foodId: string): Promise<void> {
  const { error } = await getSupabase().from("food_favorites").delete().eq("user_id", userId).eq("food_id", foodId);
  if (error) throw error;
}
