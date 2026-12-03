import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleFavorite } from "../api";
import type { UserProfile } from "../../../types/user";

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (username: string) => toggleFavorite(username),
    onSuccess: (updatedProfile: UserProfile) => {
      queryClient.setQueryData(["userProfile", updatedProfile.username], updatedProfile);
      void queryClient.invalidateQueries({ queryKey: ["posts"] });
      void queryClient.invalidateQueries({ queryKey: ["featuredPosts"] });
    },
  });
}
