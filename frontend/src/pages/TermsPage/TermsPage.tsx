import { useTranslation } from "react-i18next";

const SECTION_IDS = [
  "service",
  "accounts",
  "content",
  "rights",
  "moderation",
  "monetization",
  "notifications",
  "changes",
  "legal",
] as const;

export default function TermsPage() {
  const { t } = useTranslation();

  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="mb-2 text-3xl font-bold text-foreground">{t("terms.title")}</h1>
      <p className="mb-5 text-sm text-foreground/60">{t("terms.version")}</p>
      <aside className="mb-8 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-foreground">
        <strong>{t("terms.draftLabel")}</strong> {t("terms.draftNotice")}
      </aside>
      <div className="space-y-7">
        {SECTION_IDS.map((sectionId, index) => (
          <section key={sectionId}>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              {index + 1}. {t(`terms.sections.${sectionId}.title`)}
            </h2>
            <p className="whitespace-pre-line text-sm leading-6 text-foreground/75">
              {t(`terms.sections.${sectionId}.body`)}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
