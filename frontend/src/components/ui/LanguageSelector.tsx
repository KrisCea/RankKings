import { useTranslation } from "react-i18next";

interface LanguageSelectorProps {
  id?: string;
}

export default function LanguageSelector({ id }: LanguageSelectorProps) {
  const { t, i18n } = useTranslation();

  return (
    <select
      id={id}
      aria-label={t("navigation.language")}
      value={i18n.resolvedLanguage ?? "es"}
      onChange={(event) => {
        void i18n.changeLanguage(event.target.value);
      }}
      className="rounded-lg border border-foreground/15 bg-background px-2 py-1.5 text-sm text-foreground"
    >
      <option value="es">{t("languageNames.es")}</option>
      <option value="en">{t("languageNames.en")}</option>
    </select>
  );
}
