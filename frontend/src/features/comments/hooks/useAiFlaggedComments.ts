import { useQuery } from "@tanstack/react-query";
import { getAiFlaggedComments } from "../api";

export function useAiFlaggedComments(postId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ["aiFlaggedComments", postId],
    queryFn: () => getAiFlaggedComments(postId as string),
    enabled: postId !== null && enabled,
  });
}
