import { useState } from "react";
import { Flag } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import Modal from "../../../components/ui/Modal";
import { getErrorMessage } from "../../../lib/errors";
import { useRequireAuth } from "../../auth/hooks/useRequireAuth";
import { useCurrentUser } from "../../users/hooks/useCurrentUser";
import {
  createReport,
  REPORT_CATEGORIES,
  type ReportCategory,
  type ReportTargetType,
} from "../api";

interface ReportButtonProps {
  targetType: ReportTargetType;
  targetId: string;
  targetOwnerId: string;
}

export default function ReportButton({ targetType, targetId, targetOwnerId }: ReportButtonProps) {
  const { data: user } = useCurrentUser();
  const requireAuth = useRequireAuth();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<ReportCategory>("other");
  const [details, setDetails] = useState("");
  const [sent, setSent] = useState(false);

  const submission = useMutation({
    mutationFn: () => createReport(targetType, targetId, { category, details }),
    onSuccess: () => {
      setOpen(false);
      setSent(true);
    },
  });

  if (user?.id === targetOwnerId) return null;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submission.mutate();
  }

  return (
    <>
      <button
        type="button"
        disabled={sent}
        onClick={requireAuth(() => setOpen(true))}
        className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1.5 text-xs text-foreground/70 transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
      >
        <Flag size={14} />
        {sent ? "Reporte enviado" : "Reportar"}
      </button>

      <Modal
        open={open}
        title={
          targetType === "post"
            ? "Reportar publicación"
            : targetType === "comment"
              ? "Reportar comentario"
              : "Reportar cuenta"
        }
        onClose={() => {
          if (!submission.isPending) setOpen(false);
        }}
      >
        <form onSubmit={submit} className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          <label className="flex flex-col gap-1 text-sm">
            Motivo
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as ReportCategory)}
              className="rounded border border-foreground/20 bg-background px-3 py-2"
            >
              {REPORT_CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Detalles (opcional)
            <textarea
              maxLength={2000}
              rows={4}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              className="resize-y rounded border border-foreground/20 bg-background p-2"
              placeholder="Agrega contexto para el equipo de moderación."
            />
          </label>
          {submission.error && (
            <p role="alert" className="text-sm text-red-500">
              {getErrorMessage(submission.error, "No se pudo enviar el reporte.")}
            </p>
          )}
          <p className="text-xs text-foreground/60">
            El equipo de moderación revisará el reporte. La persona reportada no verá quién lo envió.
          </p>
          <button
            type="submit"
            disabled={submission.isPending}
            className="mt-auto self-start rounded-full bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {submission.isPending ? "Enviando…" : "Enviar reporte"}
          </button>
        </form>
      </Modal>
    </>
  );
}
