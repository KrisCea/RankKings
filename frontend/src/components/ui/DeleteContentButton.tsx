import { useState } from "react";
import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useCurrentUser } from "../../features/users/hooks/useCurrentUser";
import { getErrorMessage } from "../../lib/errors";

interface DeleteContentButtonProps {
  ownerId: string;
  label: string;
  confirmationMessage: string;
  onDelete: (reason?: string) => Promise<unknown>;
  queryKeys: QueryKey[];
  moderationReasonRequired?: boolean;
  onDeleted?: () => void;
  showText?: boolean;
}

const MODERATION_REASONS = [
  "Spam o contenido repetitivo",
  "Acoso, insultos o amenazas",
  "Discurso de odio o discriminación",
  "Contenido sexual o violento inapropiado",
  "Suplantación o información engañosa",
  "Otro motivo",
];

export default function DeleteContentButton({
  ownerId,
  label,
  confirmationMessage,
  onDelete,
  queryKeys,
  moderationReasonRequired = false,
  onDeleted,
  showText = false,
}: DeleteContentButtonProps) {
  const { data: user } = useCurrentUser();
  const queryClient = useQueryClient();
  const [reasonDialogOpen, setReasonDialogOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const deletion = useMutation({
    mutationFn: onDelete,
    onSuccess: async () => {
      setReasonDialogOpen(false);
      setSelectedReason("");
      setCustomReason("");
      onDeleted?.();
      await Promise.all(
        queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey }))
      );
    },
  });

  const isOwner = user?.id === ownerId;
  const canModerateDelete = moderationReasonRequired
    && (user?.role === "admin" || user?.role === "moderator");
  if (!user || (!isOwner && !canModerateDelete)) return null;

  const requiresReason = !isOwner && canModerateDelete;
  const reason = selectedReason === "Otro motivo" ? customReason.trim() : selectedReason;

  return (
    <>
      <span className="inline-flex items-center gap-2">
        <button
          type="button"
          aria-label={label}
          title={label}
          disabled={deletion.isPending}
          onClick={() => {
            if (requiresReason) {
              setReasonDialogOpen(true);
            } else if (window.confirm(confirmationMessage)) {
              deletion.mutate(undefined);
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-full p-1.5 text-foreground/50 transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
        >
          <Trash2 size={16} />
          <span className={showText ? "text-sm" : "sr-only"}>{label}</span>
        </button>
      </span>
      {deletion.error && (
        <span role="alert" className="ml-2 text-xs text-red-500">
          {getErrorMessage(deletion.error)}
        </span>
      )}
      {reasonDialogOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="moderation-delete-title"
            onSubmit={(event) => {
              event.preventDefault();
              if (!reason) return;
              deletion.mutate(reason);
            }}
            className="w-full max-w-lg rounded-xl border border-foreground/10 bg-background p-5 shadow-xl"
          >
            <h2 id="moderation-delete-title" className="text-lg font-semibold">
              Motivo de eliminación
            </h2>
            <p className="mt-1 text-sm text-foreground/60">{confirmationMessage}</p>
            <label className="mt-4 flex flex-col gap-1 text-sm">
              Selecciona un motivo
              <select
                required
                value={selectedReason}
                onChange={(event) => setSelectedReason(event.target.value)}
                className="rounded border border-foreground/20 bg-background px-3 py-2"
              >
                <option value="" disabled>Selecciona una opción</option>
                {MODERATION_REASONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            {selectedReason === "Otro motivo" && (
              <label className="mt-3 flex flex-col gap-1 text-sm">
                Escribe el motivo
                <textarea
                  required
                  maxLength={1000}
                  rows={3}
                  value={customReason}
                  onChange={(event) => setCustomReason(event.target.value)}
                  className="rounded border border-foreground/20 bg-background p-2"
                />
              </label>
            )}
            {deletion.error && (
              <p role="alert" className="mt-3 text-sm text-red-500">
                {getErrorMessage(deletion.error)}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={deletion.isPending}
                onClick={() => {
                  setReasonDialogOpen(false);
                  setSelectedReason("");
                  setCustomReason("");
                }}
                className="rounded-full border border-foreground/20 px-4 py-2 text-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={deletion.isPending || !reason}
                className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {deletion.isPending ? "Eliminando…" : "Eliminar y notificar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
