import { useTranslation } from "react-i18next";

export default function AdminRoleBadge({ isAdmin }: { isAdmin?: boolean }) {
  const { t } = useTranslation();
  if (!isAdmin) return null;

  return (
    <span className="ml-1 inline-flex rounded-full bg-primary/10 px-1.5 py-0.5 align-middle text-[10px] font-semibold text-primary">
      {t("author.adminBadge")}
    </span>
  );
}
