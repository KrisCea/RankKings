import { useRef, useState } from "react";
import { ChevronDown, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Avatar from "../ui/Avatar";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useCurrentUser } from "../../features/users/hooks/useCurrentUser";
import { useLogout } from "../../features/auth/hooks/useLogout";

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { data: user, isLoading, isError, refetch } = useCurrentUser();
  const logout = useLogout();

  useClickOutside(ref, () => setOpen(false));

  function handleLogout() {
    setOpen(false);
    logout.mutate(undefined, { onSuccess: () => navigate("/") });
  }

  return (
    <div className="relative z-10" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t("navigation.profileMenu")}
        title={t("navigation.profileMenu")}
        aria-haspopup="true"
        aria-expanded={open}
        aria-busy={isLoading}
        className="flex shrink-0 items-center gap-2 rounded-full p-1 pr-2 hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary"
      >
        {user ? (
          <Avatar src={user.avatarUrl} alt={user.displayName} size={32} />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-foreground/70">
            <UserRound size={18} aria-hidden="true" />
          </span>
        )}
        <ChevronDown
          size={16}
          className={`text-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-foreground/10 bg-background py-2 shadow-lg">
          <div className="border-b border-foreground/10 px-4 py-2.5">
            <p className="text-sm font-medium text-primary">
              {user?.displayName ?? (isLoading ? t("navigation.checkingAccount") : t("navigation.guest"))}
            </p>
            {user && <p className="text-xs text-foreground/60">@{user.username}</p>}
          </div>

          {!user && isError && (
            <div className="px-4 py-2">
              <p role="alert" className="mb-2 text-xs text-red-500">
                {t("navigation.sessionError")}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="text-sm text-primary hover:underline"
              >
                {t("navigation.retry")}
              </button>
            </div>
          )}

          {!user && !isLoading && (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm hover:bg-surface"
            >
              {t("navigation.login")}
            </Link>
          )}

          {user && (
            <>
              <Link
                to={`/profile/${user.username}`}
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-surface"
              >
                {t("navigation.viewProfile")}
              </Link>
              <Link
                to="/library"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-surface"
              >
                {t("navigation.library")}
              </Link>
              <Link
                to="/verification"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-surface"
              >
                {t("navigation.verification")}
              </Link>
            </>
          )}
          {user && (user.role === "admin" || user.role === "moderator") && (
            <>
              <Link
                to="/admin/moderation"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-surface"
              >
                {t("navigation.moderation")}
              </Link>
              <Link
                to="/admin/reports"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-surface"
              >
                {t("navigation.reports")}
              </Link>
            </>
          )}
          {user?.role === "admin" && (
            <Link
              to="/admin/users"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm hover:bg-surface"
            >
              {t("navigation.userManagement")}
            </Link>
          )}

          <Link
            to="/settings"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm hover:bg-surface"
          >
            {t("navigation.settings")}
          </Link>

          {user && (
            <>
              <div className="my-1 border-t border-foreground/10" />
              <button
                type="button"
                onClick={handleLogout}
                disabled={logout.isPending}
                className="block w-full px-4 py-2 text-left text-sm text-red-500 hover:bg-surface disabled:opacity-60"
              >
                {t("navigation.logout")}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}