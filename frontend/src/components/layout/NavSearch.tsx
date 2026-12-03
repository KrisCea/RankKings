import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface NavSearchProps {
  autoFocus?: boolean;
  onSearch?: () => void;
}

export default function NavSearch({ autoFocus = false, onSearch }: NavSearchProps) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (value) {
      navigate(`/search?q=${encodeURIComponent(value)}`);
      onSearch?.();
    }
  }

  return (
    <form onSubmit={submit} role="search" className="relative flex-1">
      <Search
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50"
      />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={`${t("navigation.searchWorks")}…`}
        aria-label={t("navigation.searchWorks")}
        autoFocus={autoFocus}
        className="w-full rounded-full border border-foreground/10 bg-background py-2 pl-9 pr-4 text-sm text-foreground outline-none transition-colors focus:border-primary"
      />
    </form>
  );
}
