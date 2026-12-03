import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useRequireAuth } from "../../auth/hooks/useRequireAuth";
import { useToggleFavorite } from "../hooks/useToggleFavorite";
import type { UserProfile } from "../../../types/user";

export default function FavoriteButton({ profile }: { profile: UserProfile }) {
  const { t } = useTranslation();
  const toggleFavorite = useToggleFavorite();
  const requireAuth = useRequireAuth();

  return (
    <button
      type="button"
      onClick={requireAuth(() => toggleFavorite.mutate(profile.username))}
      disabled={toggleFavorite.isPending}
      aria-pressed={profile.isFavoritedByCurrentUser}
      className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
        profile.isFavoritedByCurrentUser
          ? "border-primary bg-primary/10 text-primary"
          : "border-foreground/10 text-foreground hover:border-primary hover:text-primary"
      }`}
    >
      <Heart size={16} fill={profile.isFavoritedByCurrentUser ? "currentColor" : "none"} />
      {profile.isFavoritedByCurrentUser ? t("profile.removeFavorite") : t("profile.addFavorite")}
    </button>
  );
}
