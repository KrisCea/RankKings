import { Moon, Sun } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../hooks/useTheme";
import LanguageSelector from "../../components/ui/LanguageSelector";
import { getNotificationPreferences, updateNotificationPreferences } from "../../features/users/api";
import { useCurrentUser } from "../../features/users/hooks/useCurrentUser";
import { getErrorMessage } from "../../lib/errors";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: user } = useCurrentUser();
  const preferences = useQuery({
    queryKey: ["notificationPreferences"],
    queryFn: getNotificationPreferences,
    enabled: Boolean(user),
  });
  const updatePreferences = useMutation({
    mutationFn: updateNotificationPreferences,
    onSuccess: (value) => queryClient.setQueryData(["notificationPreferences"], value),
  });

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold text-foreground">{t("settings.title")}</h1>
      <p className="mb-6 text-sm text-foreground/60">{t("settings.description")}</p>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-foreground/10 bg-surface p-4">
          <div>
            <h2 className="font-medium text-foreground">{t("settings.appearance")}</h2>
            <p className="text-sm text-foreground/60">
              {t("settings.themeDescription", {
                theme: t(theme === "dark" ? "settings.dark" : "settings.light"),
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t("navigation.changeTheme")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-background"
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-foreground/10 bg-surface p-4">
          <div>
            <label htmlFor="language" className="font-medium text-foreground">
              {t("settings.language")}
            </label>
            <p className="text-sm text-foreground/60">{t("settings.languageDescription")}</p>
          </div>
          <LanguageSelector id="language" />
        </div>

        <div className="rounded-xl border border-foreground/10 bg-surface p-4">
          <h2 className="font-medium text-foreground">{t("settings.notifications")}</h2>
          <p className="mb-4 mt-1 text-sm text-foreground/60">{t("settings.notificationsDescription")}</p>
          {!user ? (
            <Link to="/login" className="text-sm text-primary hover:underline">
              {t("settings.loginForNotifications")}
            </Link>
          ) : (
            <div className="flex flex-col gap-3">
              {preferences.isError && (
                <p role="alert" className="text-sm text-red-500">{getErrorMessage(preferences.error)}</p>
              )}
              {updatePreferences.isError && (
                <p role="alert" className="text-sm text-red-500">{getErrorMessage(updatePreferences.error)}</p>
              )}
              {(["postsEnabled", "reviewsEnabled"] as const).map((field) => (
                <label key={field} className="flex items-center justify-between gap-4 text-sm text-foreground">
                  <span>{t(`settings.${field}`)}</span>
                  <input
                    type="checkbox"
                    checked={preferences.data?.[field] ?? true}
                    disabled={!preferences.data || updatePreferences.isPending}
                    onChange={(event) => {
                      if (preferences.data) {
                        updatePreferences.mutate({ ...preferences.data, [field]: event.target.checked });
                      }
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
