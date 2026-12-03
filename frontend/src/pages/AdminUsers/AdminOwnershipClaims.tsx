import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { decideOwnershipClaim, getPendingOwnershipClaims } from "../../features/items/api";
import { getErrorMessage } from "../../lib/errors";

export default function AdminOwnershipClaims() {
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const queryClient = useQueryClient();
  const claims = useQuery({
    queryKey: ["adminOwnershipClaims"],
    queryFn: getPendingOwnershipClaims,
  });
  const decision = useMutation({
    mutationFn: (input: { claimId: string; action: "approve" | "reject"; reason?: string }) =>
      decideOwnershipClaim(input.claimId, input.action, input.reason),
    onSuccess: async () => {
      setRejectingId(null);
      setReason("");
      await queryClient.invalidateQueries({ queryKey: ["adminOwnershipClaims"] });
      await queryClient.invalidateQueries({ queryKey: ["item"] });
    },
  });

  function reject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rejectingId || !reason.trim()) return;
    decision.mutate({ claimId: rejectingId, action: "reject", reason: reason.trim() });
  }

  return (
    <section className="mb-8">
      <h2 className="mb-1 text-lg font-semibold">Solicitudes de titularidad</h2>
      <p className="mb-3 text-sm text-foreground/60">
        Al aprobar, se atribuye la titularidad al reclamante. La cuenta debe estar verificada; una disputa congela la monetización hasta su resolución.
      </p>
      {claims.isLoading && <p role="status" className="py-4 text-sm text-foreground/60">Cargando solicitudes…</p>}
      {claims.error && (
        <p role="alert" className="rounded-xl border border-red-500/30 p-4 text-sm text-red-500">
          {getErrorMessage(claims.error, "No se pudieron cargar las solicitudes de titularidad.")}
        </p>
      )}
      {decision.error && (
        <p role="alert" className="mb-3 rounded-xl border border-red-500/30 p-4 text-sm text-red-500">
          {getErrorMessage(decision.error, "No se pudo revisar la solicitud.")}
        </p>
      )}
      {!claims.isLoading && !claims.error && claims.data?.length === 0 && (
        <p className="rounded-xl border border-foreground/10 bg-surface p-5 text-sm text-foreground/60">
          No hay solicitudes pendientes.
        </p>
      )}
      <div className="flex flex-col gap-3">
        {claims.data?.map((claim) => (
          <article key={claim.id} className="rounded-xl border border-foreground/10 bg-surface p-5">
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{claim.itemTitle}</h3>
                <p className="text-sm text-foreground/60">
                  {claim.itemCategory} ·{" "}
                  {claim.ownershipType === "creator" ? "declara ser titular" : "representante autorizado"} ·{" "}
                  {new Date(claim.requestedAt).toLocaleString()}
                </p>
              </div>
              <Link to={`/item/${claim.itemId}`} className="text-sm text-primary hover:underline">
                Ver Rankable Item
              </Link>
            </header>
            <p className="mt-3 whitespace-pre-wrap text-sm">{claim.explanation}</p>
            <p className="mt-3 text-sm">
              Contacto:{" "}
              <a className="text-primary hover:underline" href={`mailto:${claim.contactEmail}`}>
                {claim.contactEmail}
              </a>
            </p>
            {claim.officialLink && (
              <a
                href={claim.officialLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-primary hover:underline"
              >
                Abrir enlace oficial
              </a>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={decision.isPending}
                onClick={() => decision.mutate({ claimId: claim.id, action: "approve" })}
                className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                Aprobar titularidad
              </button>
              {rejectingId !== claim.id && (
                <button
                  type="button"
                  disabled={decision.isPending}
                  onClick={() => {
                    setRejectingId(claim.id);
                    setReason("");
                  }}
                  className="rounded-full border border-red-500/40 px-4 py-2 text-sm text-red-500 disabled:opacity-50"
                >
                  Rechazar
                </button>
              )}
            </div>
            {rejectingId === claim.id && (
              <form onSubmit={reject} className="mt-3 flex flex-col gap-2">
                <label className="flex flex-col gap-1 text-sm">
                  Motivo del rechazo
                  <textarea
                    required
                    maxLength={1000}
                    rows={3}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className="rounded border border-foreground/20 bg-background p-2"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={decision.isPending || !reason.trim()}
                    className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {decision.isPending ? "Guardando…" : "Confirmar rechazo"}
                  </button>
                  <button
                    type="button"
                    disabled={decision.isPending}
                    onClick={() => setRejectingId(null)}
                    className="rounded-full border border-foreground/20 px-4 py-2 text-sm"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
