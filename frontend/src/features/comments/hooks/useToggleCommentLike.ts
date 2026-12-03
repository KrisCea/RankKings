import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleCommentLike } from "../api";
import type { Comment, Review } from "../../../types/comment";
import type { Post } from "../../../types/post";

export function useToggleCommentLike(postId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => toggleCommentLike(commentId),

    onSuccess: (updatedComment: Comment) => {
      const commentsPostId = postId || updatedComment.postId;
      queryClient.setQueryData<Comment[]>(["comments", commentsPostId], (old) =>
        old?.map((c) => (c.id === updatedComment.id ? updatedComment : c))
      );
      if (updatedComment.kind === "review") {
        const updatedReview: Review = { ...updatedComment, kind: "review" };
        const updateFeedReviews = (old?: Post[]) =>
          old?.map((post) =>
            post.id === updatedReview.id && post.kind === "review" && post.review
              ? {
                  ...post,
                  review: {
                    ...post.review,
                    likesCount: updatedReview.likesCount,
                    likedByCurrentUser: updatedReview.likedByCurrentUser,
                  },
                }
              : post
          );
        queryClient.setQueryData<Post[]>(["posts"], updateFeedReviews);
        queryClient.setQueryData<Post[]>(["featuredPosts"], updateFeedReviews);
        queryClient.setQueriesData<Review[]>({ queryKey: ["itemReviews"] }, (old) =>
          old?.map((review) => (review.id === updatedReview.id ? updatedReview : review))
        );
        queryClient.setQueriesData<Review[]>(
          {
            predicate: (query) =>
              query.queryKey[0] === "userPosts" && query.queryKey[2] === "review",
          },
          (old) => old?.map((review) => (review.id === updatedReview.id ? updatedReview : review))
        );
      }
    },
  });
}