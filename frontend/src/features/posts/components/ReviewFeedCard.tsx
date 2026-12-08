import { Link } from "react-router-dom";
import { Heart, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import Avatar from "../../../components/ui/Avatar";
import AdminRoleBadge from "../../../components/ui/AdminRoleBadge";
import type { Post } from "../../../types/post";

interface ReviewFeedCardProps {
  post: Post;
  onToggleLike: (reviewId: string) => void;
  likePending: boolean;
}

export default function ReviewFeedCard({ post, onToggleLike, likePending }: ReviewFeedCardProps) {
  const { t } = useTranslation();
  const liked = post.review?.likedByCurrentUser ?? false;

  return (
    <article
      data-theme={post.category}
      className="mb-4 overflow-hidden rounded-xl border border-foreground/10 bg-surface p-4"
    >
      <div className="flex items-center gap-3">
        <Link to={`/profile/${post.author.username}`} aria-label={post.author.displayName}>
          <Avatar src={post.author.avatarUrl} alt={post.author.displayName} size={36} />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {post.author.displayName}
            <AdminRoleBadge isAdmin={post.author.isAdmin} />
          </p>
          <p className="text-xs text-foreground/50">@{post.author.username}</p>
        </div>
        <span className="ml-auto rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          {t("feed.review")}
        </span>
      </div>

      <Link to={`/item/${post.rankableItem.id}`} className="mt-3 block text-sm font-medium text-primary hover:underline">
        {t("feed.reviewOf", { title: post.rankableItem.title })}
      </Link>
      {typeof post.review?.authorScore === "number" && (
        <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <Star size={15} className="text-primary" fill="currentColor" />
          {post.review.authorScore.toFixed(1)}
        </p>
      )}
      <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/80">{post.caption}</p>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-foreground/50">{new Date(post.createdAt).toLocaleDateString()}</p>
        <button
          type="button"
          onClick={() => onToggleLike(post.id)}
          disabled={likePending}
          aria-label={t(liked ? "feed.unlikeReview" : "feed.likeReview")}
          aria-pressed={liked}
          className={`flex items-center gap-1 text-xs transition-colors disabled:opacity-50 ${
            liked ? "text-primary" : "text-foreground/50 hover:text-primary"
          }`}
        >
          <Heart size={14} fill={liked ? "currentColor" : "none"} />
          {post.review?.likesCount ?? 0}
        </button>
      </div>
    </article>
  );
}
