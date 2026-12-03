import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CATEGORIES } from "../../categories/registry";
import { useClickOutside } from "../../hooks/useClickOutside";

export default function CategoriesDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();
  const { pathname } = useLocation();

  useClickOutside(ref, () => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        className="flex items-center gap-1 text-sm text-foreground transition-colors hover:text-primary"
      >
        {t("navigation.categories")}
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-48 rounded-xl border border-foreground/10 bg-background py-2 shadow-lg">
          <Link
            to="/"
            aria-current={pathname === "/" ? "page" : undefined}
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm text-foreground hover:bg-surface"
          >
            {t("navigation.forYou")}
          </Link>
          <div className="my-1 border-t border-foreground/10" />
          {Object.values(CATEGORIES).map((cat) => (
            <Link
              key={cat.id}
              to={`/${cat.id}`}
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm text-foreground hover:bg-surface"
            >
              {t(`categories.${cat.id}`)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}