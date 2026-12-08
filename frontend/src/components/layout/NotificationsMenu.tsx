import { useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useClickOutside } from "../../hooks/useClickOutside";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type UserNotification,
} from "../../features/users/api";
import { useCurrentUser } from "../../features/users/hooks/useCurrentUser";
import { getErrorMessage } from "../../lib/errors";

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { data: user } = useCurrentUser();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
    enabled: Boolean(user),
    refetchInterval: 30000,
  });
  const readOne = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
  const readAll = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  useClickOutside(ref, () => setOpen(false));

  async function openNotification(notification: UserNotification) {
    if (readOne.isPending) return;
    try {
      await readOne.mutateAsync(notification.id);
      setOpen(false);
      if (notification.itemId) {
        navigate(`/item/${notification.itemId}`);
      }
    } catch {
      // The mutation error is rendered in the open notification panel.
    }
  }

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t("notifications.title")}
        aria-expanded={open}
        className="nav-press relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-surface"
      >
        <Bell size={18} className="nav-press-icon nav-press-bell" />
        {!!data?.unreadCount && (
          <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
            {data.unreadCount > 9 ? "9+" : data.unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label={t("notifications.title")}
          className="absolute right-0 z-50 mt-2 max-h-[min(70vh,32rem)] w-[min(20rem,calc(100vw-1rem))] overflow-y-auto rounded-xl border border-foreground/10 bg-background shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-foreground/10 px-4 py-3">
            <h2 className="font-semibold text-foreground">{t("notifications.title")}</h2>
            {!!data?.unreadCount && (
              <button
                type="button"
                onClick={() => readAll.mutate()}
                disabled={readAll.isPending}
                className="text-xs text-primary hover:underline disabled:opacity-60"
              >
                {t("notifications.markAllRead")}
              </button>
            )}
          </div>
          {(isError || readOne.isError || readAll.isError) && (
            <p role="alert" className="px-4 py-3 text-xs text-red-500">
              {getErrorMessage(error ?? readOne.error ?? readAll.error)}
            </p>
          )}
          {isLoading ? (
            <p className="px-4 py-6 text-center text-sm text-foreground/60">{t("notifications.loading")}</p>
          ) : data?.notifications.length ? (
            <ul>
              {data.notifications.map((notification) => {
                const isModerationDeletion = notification.activityType === "moderation-deletion";
                return (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => void openNotification(notification)}
                    className={`w-full px-4 py-3 text-left hover:bg-surface ${
                      notification.readAt ? "" : "bg-primary/5"
                    }`}
                  >
                    {isModerationDeletion ? (
                      <>
                        <span className="block text-sm text-foreground">
                          <strong>{notification.actor.displayName}</strong>{" "}
                          {t("notifications.moderationDeletion")}
                        </span>
                        {notification.moderationReason && (
                          <span className="mt-1 block text-sm text-foreground/80">
                            {t("notifications.moderationReason")}: {notification.moderationReason}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="block text-sm text-foreground">
                        <strong>{notification.actor.displayName}</strong>{" "}
                        {t(`notifications.${notification.activityType}`)}{" "}
                        <strong>{notification.itemTitle}</strong>
                      </span>
                    )}
                    <span className="mt-1 block text-xs text-foreground/50">
                      {new Date(notification.createdAt).toLocaleString()}
                    </span>
                  </button>
                </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-6 text-center text-sm text-foreground/60">{t("notifications.empty")}</p>
          )}
        </section>
      )}
    </div>
  );
}
