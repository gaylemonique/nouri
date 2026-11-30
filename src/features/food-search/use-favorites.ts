"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/features/auth/use-session";
import { addFavorite, fetchFavoriteFoods, removeFavorite } from "@/services/repositories/favorites-repository";
import type { CatalogFood } from "@/services/repositories/food-repository";

export const favoriteKeys = { all: (userId: string) => ["favorites", userId] as const };

const useUserId = () => useSession().session?.user.id ?? "";

// Saved foods, newest first. Cached on the device like the other lists.
export function useFavorites() {
  const userId = useUserId();
  return useQuery({
    queryKey: favoriteKeys.all(userId),
    queryFn: () => fetchFavoriteFoods(userId),
    enabled: Boolean(userId),
  });
}

export function useIsFavorite(foodId: string): boolean {
  return useFavorites().data?.some((f) => f.id === foodId) ?? false;
}

// Optimistic star: the list changes at once and goes back if the save fails;
// check mutation.isError to say so. ponytail: unlike diary writes, this does
// not queue offline, so a toggle without a connection is undone. Route it
// through a queue if people ask to save favorites offline.
export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const userId = useUserId();
  const key = favoriteKeys.all(userId);
  return useMutation({
    mutationFn: ({ food, save }: { food: CatalogFood; save: boolean }) =>
      save ? addFavorite(userId, food.id) : removeFavorite(userId, food.id),
    onMutate: async ({ food, save }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<CatalogFood[]>(key);
      queryClient.setQueryData<CatalogFood[]>(key, (old = []) =>
        save ? [food, ...old.filter((f) => f.id !== food.id)] : old.filter((f) => f.id !== food.id),
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      queryClient.setQueryData(key, context?.previous);
    },
  });
}
