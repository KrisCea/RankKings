import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CATEGORIES } from "../../categories/registry";
import LanguageSelector from "../ui/LanguageSelector";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

export default function MobileMenu({ open, onClose }: MobileMenuProps) {
  const { t } = useTranslation();
  if (!open) return null;

  return (
    <div className="border-t border-foreground/10 lg:hidden">
      <ul className="flex flex-col gap-1 px-6 py-4">
        <li>
          <Link
            to="/search"
            onClick={onClose}
            className="flex items-center gap-2 rounded-md px-2 py-2.5 text-sm text-foreground hover:bg-surface"
          >
            <Search size={16} />
            {t("navigation.searchWorks")}
          </Link>
        </li>
        <li className="flex items-center justify-between gap-3 px-2 py-2">
          <span className="text-sm text-foreground">{t("navigation.language")}</span>
          <LanguageSelector />
        </li>
        <li className="px-2 py-1.5 text-xs font-semibold uppercase text-foreground/50">
          {t("navigation.categories")}
        </li>
        <li>
          <Link
            to="/"
            onClick={onClose}
            className="block rounded-md px-2 py-2.5 text-sm text-foreground hover:bg-surface"
          >
            {t("navigation.forYou")}
          </Link>
        </li>
        {Object.values(CATEGORIES).map((cat) => (
          <li key={cat.id}>
            <Link
              to={`/${cat.id}`}
              onClick={onClose}
              className="block rounded-md px-2 py-2.5 text-sm text-foreground hover:bg-surface"
            >
              {t(`categories.${cat.id}`)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}