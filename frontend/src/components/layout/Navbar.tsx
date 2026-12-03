import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Search, Plus, Menu, X, Sun, Moon } from "lucide-react";
import { useTranslation } from "react-i18next";
import CategoriesDropdown from "./CategoriesDropdown";
import ProfileMenu from "./ProfileMenu";
import MobileMenu from "./MobileMenu";
import NavSearch from "./NavSearch";
import NotificationsMenu from "./NotificationsMenu";
import AnnouncementTicker from "./AnnouncementTicker";
import LanguageSelector from "../ui/LanguageSelector";
import { useTheme } from "../../hooks/useTheme";
import { CATEGORY_LIST } from "../../categories/registry";

export default function Navbar() {
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const queryClient = useQueryClient();
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  const category = CATEGORY_LIST.find((entry) => entry.id === firstSegment);

  function toggleMobilePanel() {
    setMobileSearchOpen(false);
    setMobilePanelOpen((o) => !o);
  }

  function toggleMobileSearch() {
    setMobilePanelOpen(false);
    setMobileSearchOpen((o) => !o);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background">
      <nav className="mx-auto flex min-w-0 max-w-6xl items-center gap-1 px-2 py-3 sm:gap-4 sm:px-6 sm:py-4 2xl:max-w-7xl">
        <div className="inline-flex min-w-0 shrink-0 items-baseline gap-1 text-base font-semibold tracking-tight sm:text-lg">
          <Link
            to="/"
            aria-label={`RankKings - ${t("navigation.forYou")}`}
            className="shrink-0 text-accent"
          >
            RankKings
          </Link>
          {category && (
            <Link
              to={`/${category.id}`}
              aria-current="page"
              aria-label={t(`categories.${category.id}`)}
              onClick={() => {
                void queryClient.invalidateQueries({ queryKey: ["posts"] });
                void queryClient.invalidateQueries({ queryKey: ["featuredPosts"] });
              }}
              className="inline-flex min-w-0 items-baseline gap-1 text-xs font-medium tracking-normal text-foreground/70 hover:text-primary sm:text-sm"
            >
              <span aria-hidden="true">·</span>
              <span className="min-w-6 max-w-[calc(100vw-320px)] truncate sm:max-w-none">
                {t(`categories.${category.id}`)}
              </span>
            </Link>
          )}
        </div>

        <ul className="hidden shrink-0 items-center gap-6 lg:flex">
          <li>
            <CategoriesDropdown />
          </li>
        </ul>

        <div className="hidden max-w-md flex-1 items-center lg:flex">
          <NavSearch />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-0 sm:gap-3">
          <Link
            to="/create-post"
            aria-label={t("navigation.publish")}
            title={t("navigation.publish")}
            className="nav-press flex aspect-square h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-105"
          >
            <Plus size={18} />
          </Link>

          <NotificationsMenu />

          <div className="hidden lg:block">
            <LanguageSelector />
          </div>

          <button
            aria-label={t("navigation.search")}
            aria-expanded={mobileSearchOpen}
            onClick={toggleMobileSearch}
            className="nav-press hidden h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-surface sm:flex lg:hidden"
          >
            <Search size={18} className="nav-press-icon nav-press-search" />
          </button>

          <button
            onClick={toggleTheme}
            aria-label={t("navigation.changeTheme")}
            className="nav-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-surface"
          >
            {theme === "light" ? (
              <Moon size={18} className="nav-press-icon nav-press-theme" />
            ) : (
              <Sun size={18} className="nav-press-icon nav-press-theme" />
            )}
          </button>

          <ProfileMenu />

          <button
            aria-label={mobilePanelOpen ? t("navigation.closeMenu") : t("navigation.menu")}
            aria-expanded={mobilePanelOpen}
            onClick={toggleMobilePanel}
            className="nav-press inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md p-0 text-primary lg:hidden"
          >
            {mobilePanelOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnnouncementTicker />

      {mobileSearchOpen && (
        <div className="border-t border-foreground/10 px-6 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <NavSearch autoFocus onSearch={() => setMobileSearchOpen(false)} />
            <button
              aria-label={t("navigation.closeSearch")}
              onClick={() => setMobileSearchOpen(false)}
              className="shrink-0 rounded-md p-2 text-foreground hover:bg-surface"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <MobileMenu open={mobilePanelOpen} onClose={() => setMobilePanelOpen(false)} />
    </header>
  );
}