import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useComments } from "../hooks/useComments";
import { useAiFlaggedComments } from "../hooks/useAiFlaggedComments";
import { useAddComment } from "../hooks/useAddComment";
import { useToggleCommentLike } from "../hooks/useToggleCommentLike";
import { useCurrentUser } from "../../users/hooks/useCurrentUser";
import { useRequireAuth } from "../../auth/hooks/useRequireAuth";
import CommentList from "./CommentList";
import CommentInput from "./CommentInput";
import type { Comment } from "../../../types/comment";
import { getErrorMessage } from "../../../lib/errors";

interface CommentsPanelProps {
  postId: string | null;
  onClose: () => void;
}

interface ReplyTarget {
  parentId: string; // comentario principal del hilo
  username: string; // a quién se responde
}

export default function CommentsPanel({ postId, onClose }: CommentsPanelProps) {
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
  const [showAiFlagged, setShowAiFlagged] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();

  const { data: user, isLoading: userLoading } = useCurrentUser();
  const requireAuth = useRequireAuth();

  const { data: comments, isLoading } = useComments(postId);
  const aiFlaggedComments = useAiFlaggedComments(postId, showAiFlagged);
  const addComment = useAddComment(postId ?? "");
  const toggleLike = useToggleCommentLike(postId ?? "");

  // Cierra con la tecla Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleReply = requireAuth((comment: Comment) => {
    setReplyTarget({
      parentId: comment.parentId ?? comment.id,
      username: comment.author.username,
    });
  });

  function handleSubmit(text: string) {
    addComment.mutate(
      {
        text,
        parentId: replyTarget?.parentId,
        replyToUsername: replyTarget?.username,
      },
      { onSuccess: () => setReplyTarget(null) }
    );
  }

  if (postId === null) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full md:max-w-xl h-[85vh] md:h-180 max-h-[90vh] bg-background rounded-t-2xl md:rounded-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-foreground/10 p-4">
          <h2 className="font-semibold text-foreground">Comentarios</h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-full p-1.5 hover:bg-surface text-foreground/70"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4">
          <CommentList
            comments={comments ?? []}
            isLoading={isLoading}
            onToggleLike={requireAuth((id: string) => toggleLike.mutate(id))}
            onReply={handleReply}
          />
          <section className="border-t border-foreground/10 py-3">
            <button
              type="button"
              aria-expanded={showAiFlagged}
              aria-controls="ai-flagged-comments"
              onClick={() => setShowAiFlagged((visible) => !visible)}
              className="flex w-full items-center justify-between gap-3 py-2 text-left text-sm text-foreground/70 hover:text-foreground"
            >
              <span>{t(showAiFlagged ? "comments.hideAiFlagged" : "comments.showAiFlagged")}</span>
              {showAiFlagged ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {showAiFlagged && (
              <div id="ai-flagged-comments" className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3">
                <p className="py-2 text-xs text-foreground/60">
                  {t("comments.aiFlaggedNotice")}
                </p>
                {aiFlaggedComments.error ? (
                  <p role="alert" className="py-3 text-sm text-red-500">
                    {getErrorMessage(aiFlaggedComments.error, t("comments.aiFlaggedError"))}
                  </p>
                ) : (
                  <CommentList
                    comments={aiFlaggedComments.data ?? []}
                    isLoading={aiFlaggedComments.isLoading}
                    onToggleLike={requireAuth((id: string) => toggleLike.mutate(id))}
                    onReply={handleReply}
                    emptyMessage={t("comments.aiFlaggedEmpty")}
                  />
                )}
              </div>
            )}
          </section>
        </div>

        <div className="px-4 pb-4">
          {user ? (
            <CommentInput
              onSubmit={handleSubmit}
              isSubmitting={addComment.isPending}
              replyingTo={replyTarget?.username}
              onCancelReply={() => setReplyTarget(null)}
            />
          ) : (
            !userLoading && (
              <p className="mt-2 border-t border-foreground/10 pt-3 text-center text-sm text-foreground/60">
                <Link
                  to="/login"
                  state={{
                    from: location.pathname + location.search,
                    reason: "auth-required",
                  }}
                  className="text-primary hover:underline"
                >
                  Inicia sesión
                </Link>{" "}
                para comentar.
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}