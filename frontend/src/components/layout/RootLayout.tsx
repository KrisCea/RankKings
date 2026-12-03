import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "./Navbar";
import { CATEGORY_LIST } from "../../categories/registry";

export default function RootLayout() {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation();
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  const categoryId = CATEGORY_LIST.find((category) => category.id === firstSegment)?.id;
  const categoryLabel = categoryId ? t(`categories.${categoryId}`) : undefined;

  useEffect(() => {
    document.title = categoryLabel ? `Rankkings - ${categoryLabel}` : "Rankkings";
    document.documentElement.lang = i18n.resolvedLanguage ?? "es";
  }, [categoryLabel, i18n.resolvedLanguage]);

  return (
    <div data-theme={categoryId} className="bg-background text-foreground min-h-screen">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 2xl:max-w-7xl">
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-6xl px-4 pb-6 text-center text-xs text-foreground/50 2xl:max-w-7xl">
        <Link to="/terms" className="hover:text-primary hover:underline">
          {t("terms.footerLink")}
        </Link>
      </footer>
    </div>
  );
}