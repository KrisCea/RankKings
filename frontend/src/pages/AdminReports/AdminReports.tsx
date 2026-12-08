import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "../../features/users/hooks/useCurrentUser";
import {
  getReportQueue,
  REPORT_CATEGORIES,
  reviewReport,
  type ReportDecision,
  type ReportStatus,
} from "../../features/reports/api";
import { getErrorMessage } from "../../lib/errors";

export default function AdminReports() {
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ReportStatus>("pending");
  const [page, setPage] = useState(0);
  const [reviewing, setReviewing] = useState<{ id: string; decision: ReportDecision } | null>(null);
  const [note, setNote] = useState("");

  const queue = useQuery({
    queryKey: ["adminReports", status, page],
    queryFn: () => getReportQueue(status, page),
    enabled: user?.role === "admin" || user?.role === "moderator",
  });
  const decision = useMutation({
    mutationFn: () => {
      if (!reviewing) throw new Error("Selecciona un reporte para revisar.");
      return reviewReport(reviewing.id, reviewing.decision, note.trim());
    },
    onSuccess: async () => {
      setReviewing(null);
      setNote("");
      await queryClient.invalidateQueries({ queryKey: ["adminReports"] });
    },
  });

  if (userLoading) return <p role="status" className="p-6">Comprobando permisos…</p>;
  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-foreground/10 bg-surface p-6 text-center">
        <p>Inicia sesión con una cuenta moderadora o administradora para revisar reportes.</p>
        <Link className="mt-3 inline-block text-primary hover:underline" to="/login">Iniciar sesión</Link>
      </div>
    );
  }
  if (user.role !== "admin" && user.role !== "moderator") {
    return <p role="alert" className="mx-auto max-w-2xl py-12 text-center text-foreground/60">No tienes permisos para revisar reportes.</p>;
  }

  const reports = queue.data?.items ?? [];

  function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reviewing && note.trim()) decision.mutate();
  }

  return (
    <section className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Reportes</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Revisa reportes de publicaciones, comentarios y cuentas. La decisión queda registrada para el equipo.
        </p>
      </header>

      <div className="mb-5 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Estado
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as ReportStatus);
              setPage(0);
              setReviewing(null);
            }}
            className="rounded border border-foreground/20 bg-background px-3 py-2"
          >
            <option value="pending">Pendientes</option>
            <option value="reviewed">Revisados</option>
            <option value="dismissed">Descartados</option>
          </select>
        </label>
        <Link to="/admin/moderation" className="text-sm text-primary hover:underline">
          Ir a moderación de contenido
        </Link>
      </div>

      {queue.isLoading && <p role="status" className="py-10 text-center text-foreground/60">Cargando reportes…</p>}
      {queue.error && (
        <p role="alert" className="rounded-xl border border-red-500/30 p-4 text-sm text-red-500">
          {getErrorMessage(queue.error, "No se pudieron cargar los reportes.")}
        </p>
      )}
      {decision.error && (
        <p role="alert" className="mb-4 rounded-xl border border-red-500/30 p-4 text-sm text-red-500">
          {getErrorMessage(decision.error, "No se pudo guardar la revisión.")}
        </p>
      )}
      {!queue.isLoading && !queue.error && reports.length === 0 && (
        <p className="rounded-xl border border-foreground/10 bg-surface p-8 text-center text-sm text-foreground/60">
          No hay reportes en este estado.
        </p>
      )}

      <div className="flex flex-col gap-3">
        {reports.map((report) => {
          const category = REPORT_CATEGORIES.find((item) => item.value === report.category)?.label ?? report.category;
          const targetLink = report.targetType === "post"
            ? `/post/${encodeURIComponent(report.targetId)}`
            : report.targetType === "comment"
              ? report.targetPostId
                ? `/post/${encodeURIComponent(report.targetPostId)}`
                : null
              : report.targetUsername
                ? `/profile/${encodeURIComponent(report.targetUsername)}`
                : null;
          const active = reviewing?.id === report.id;

          return (
            <article key={report.id} className="rounded-xl border border-foreground/10 bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-foreground/50">
                    Reporte de {
                      report.targetType === "post"
                        ? "publicación"
                        : report.targetType === "comment"
                          ? "comentario"
                          : "cuenta"
                    } · {report.status}
                  </p>
                  <h2 className="mt-1 break-words whitespace-pre-wrap font-semibold">{report.targetLabel}</h2>
                  <p className="mt-1 text-sm text-foreground/60">
                    {category} · Reportado por @{report.reporterUsername} · {new Date(report.submittedAt).toLocaleString()}
                  </p>
                  {report.targetUsername && (
                    <p className="text-sm text-foreground/60">Cuenta: @{report.targetUsername}</p>
                  )}
                  {report.targetAuthorUsername && (
                    <p className="text-sm text-foreground/60">Autor: @{report.targetAuthorUsername}</p>
                  )}
                </div>
                {targetLink && (
                  <Link to={targetLink} className="text-sm text-primary hover:underline">
                    {report.targetType === "comment" ? "Ver comentario" : "Ver contenido"}
                  </Link>
                )}
              </div>
              {report.details && <p className="mt-3 whitespace-pre-wrap text-sm">{report.details}</p>}
              {report.resolutionNote && (
                <p className="mt-3 border-t border-foreground/10 pt-3 text-sm text-foreground/70">
                  Revisión de @{report.reviewerUsername ?? "moderación"}: {report.resolutionNote}
                </p>
              )}
              {status === "pending" && !active && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={decision.isPending}
                    onClick={() => {
                      setReviewing({ id: report.id, decision: "reviewed" });
                      setNote("");
                    }}
                    className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                  >
                    Marcar revisado
                  </button>
                  <button
                    type="button"
                    disabled={decision.isPending}
                    onClick={() => {
                      setReviewing({ id: report.id, decision: "dismissed" });
                      setNote("");
                    }}
                    className="rounded-full border border-foreground/20 px-4 py-2 text-sm disabled:opacity-50"
                  >
                    Descartar reporte
                  </button>
                </div>
              )}
              {active && (
                <form onSubmit={submitDecision} className="mt-4 flex flex-col gap-2">
                  <label className="flex flex-col gap-1 text-sm">
                    Nota de revisión (requerida)
                    <textarea
                      required
                      maxLength={1000}
                      rows={3}
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      className="rounded border border-foreground/20 bg-background p-2"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={decision.isPending || !note.trim()}
                      className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                    >
                      Confirmar revisión
                    </button>
                    <button
                      type="button"
                      disabled={decision.isPending}
                      onClick={() => setReviewing(null)}
                      className="rounded-full border border-foreground/20 px-4 py-2 text-sm"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between text-sm">
        <button
          type="button"
          disabled={page === 0 || queue.isFetching}
          onClick={() => setPage((value) => Math.max(0, value - 1))}
          className="rounded-full border border-foreground/20 px-4 py-2 disabled:opacity-40"
        >
          Anterior
        </button>
        <span className="text-foreground/60">
          Página {page + 1} de {Math.max(queue.data?.page.totalPages ?? 0, 1)}
        </span>
        <button
          type="button"
          disabled={!queue.data?.page.hasMore || queue.isFetching}
          onClick={() => setPage((value) => value + 1)}
          className="rounded-full border border-foreground/20 px-4 py-2 disabled:opacity-40"
        >
          Siguiente
        </button>
      </div>
    </section>
  );
}
