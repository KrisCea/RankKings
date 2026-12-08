import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Star } from "lucide-react";
import DeleteContentButton from "../../components/ui/DeleteContentButton";
import Tabs, { type TabItem } from "../../components/ui/Tabs";
import PostMediaFrame from "../../features/posts/components/PostMediaFrame";
import ReviewList from "../../features/posts/components/ReviewList";
import CreateReviewForm from "../../features/posts/components/CreateReviewForm";
import PostActions from "../../features/posts/components/PostActions";
import VerificationBadge from "../../features/posts/components/VerificationBadge";
import ItemDetails from "../../features/posts/components/ItemDetails";
import CreatorCard from "../../features/items/components/CreatorCard";
import ExternalLinks from "../../features/items/components/ExternalLinks";
import ItemChildrenList from "../../features/items/components/ItemChildrenList";
import CommentsPanel from "../../features/comments/components/CommentsPanel";
import SharePanel from "../../features/share/components/SharePanel";
import { useItem } from "../../features/items/hooks/useItem";
import { useItemChildren } from "../../features/items/hooks/useItemChildren";
import { useItemReviews } from "../../features/posts/hooks/useItemReviews";
import { useItemPost } from "../../features/posts/hooks/useItemPost";
import { useToggleVote } from "../../features/posts/hooks/useToggleVote";
import { useRatePost } from "../../features/posts/hooks/useRatePost";
import { useUnratePost } from "../../features/posts/hooks/useUnratePost";
import { useToggleCommentLike } from "../../features/comments/hooks/useToggleCommentLike";
import { CATEGORIES, CHILDREN_LABELS } from "../../categories/registry";
import { useRequireAuth } from "../../features/auth/hooks/useRequireAuth";
import SaveButton from "../../features/items/components/SaveButton";
import { getErrorMessage } from "../../lib/errors";
import { deletePost } from "../../features/posts/api";
import { useCurrentUser } from "../../features/users/hooks/useCurrentUser";
import {
  getMyOwnershipClaims,
  submitOwnershipClaim,
  type OwnershipClaimInput,
} from "../../features/items/api";

type ItemTab = "reviews" | "children" | "links" | "details";

export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState<ItemTab>("reviews");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [ownershipFormOpen, setOwnershipFormOpen] = useState(false);
  const [ownershipType, setOwnershipType] = useState<OwnershipClaimInput["ownershipType"]>("creator");
  const [ownershipEmail, setOwnershipEmail] = useState("");
  const [ownershipLink, setOwnershipLink] = useState("");
  const [ownershipExplanation, setOwnershipExplanation] = useState("");
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [sharePostId, setSharePostId] = useState<string | null>(null);

  const { data: item, isLoading, isError } = useItem(id);
  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();
  const myOwnershipClaims = useQuery({
    queryKey: ["myOwnershipClaims"],
    queryFn: getMyOwnershipClaims,
    enabled: Boolean(currentUser),
  });
  const ownershipClaim = useMutation({
    mutationFn: (input: OwnershipClaimInput) => submitOwnershipClaim(id ?? "", input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["item", id] }),
        queryClient.invalidateQueries({ queryKey: ["myOwnershipClaims"] }),
      ]);
      setOwnershipFormOpen(false);
    },
  });
  const { data: parent } = useItem(item?.parentId);
  const {
    data: itemPost,
    isLoading: itemPostLoading,
    error: itemPostError,
  } = useItemPost(item?.id);
  const { data: children, isLoading: childrenLoading } = useItemChildren(
    item && item.childrenCount > 0 ? item.id : undefined
  );
  const {
    data: reviews,
    isLoading: reviewsLoading,
    error: reviewsError,
  } = useItemReviews(item?.id);

  const toggleVote = useToggleVote();
  const ratePost = useRatePost();
  const unratePost = useUnratePost();
  const toggleReviewLike = useToggleCommentLike(itemPost?.id ?? "");

  const requireAuth = useRequireAuth();

  const handlers = {
    onToggleVote: requireAuth((postId: string) => toggleVote.mutate(postId)),
    onRate: requireAuth((postId: string, score: number) =>
      ratePost.mutate({ postId, score })
    ),
    onUnrate: requireAuth((postId: string) => unratePost.mutate(postId)),
    onOpenComments: (postId: string) => setCommentsPostId(postId), // leer comentarios es libre
    onOpenShare: requireAuth((postId: string) => setSharePostId(postId)),
  };

  function goBack() {
    // key "default" = primera página de la sesión: no hay historial al que volver
    if (location.key === "default") navigate("/");
    else navigate(-1);
  }

  function submitOwnershipRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ownershipClaim.mutate({
      ownershipType,
      contactEmail: ownershipEmail.trim(),
      officialLink: ownershipLink.trim() || undefined,
      explanation: ownershipExplanation.trim(),
    });
  }

  if (isLoading) {
    return <div className="mx-auto h-96 max-w-2xl animate-pulse rounded-xl bg-surface" />;
  }

  if (isError || !item) {
    return (
      <p className="py-12 text-center text-foreground/60">No encontramos este ítem.</p>
    );
  }

  const childrenLabel = CHILDREN_LABELS[item.category];
  const noItemPost = isAxiosError(itemPostError) && itemPostError.response?.status === 404;
  const directRating = itemPost?.averageRating ?? item.averageRating;
  const directCount = itemPost?.ratingsCount ?? item.ratingsCount;
  const myClaim = myOwnershipClaims.data?.find((claim) => claim.itemId === item.id);

  const tabs: TabItem<ItemTab>[] = [
    { id: "reviews", label: "Reseñas", count: reviews?.length },
    ...(item.childrenCount > 0
      ? [{ id: "children" as const, label: childrenLabel, count: item.childrenCount }]
      : []),
    { id: "links", label: "Dónde encontrarlo", count: item.externalLinks.length },
    { id: "details", label: "Detalles" },
  ];

  return (
    <div data-theme={item.category} className="mx-auto max-w-2xl">
      <button
        onClick={goBack}
        className="mb-4 flex items-center gap-1.5 text-sm text-foreground/70 hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Volver
      </button>

      {/* Portada y datos principales */}
      <div className="mb-4 flex gap-4">
        <img
          src={item.coverUrl}
          alt={item.title}
          className="h-32 w-32 shrink-0 rounded-xl object-cover sm:h-40 sm:w-40"
        />
        <div className="min-w-0 flex-1">
          {parent && (
            <Link
              to={`/item/${parent.id}`}
              className="text-xs text-foreground/50 hover:text-primary"
            >
              Parte de {parent.title}
            </Link>
          )}
          <h1 className="text-xl font-bold leading-tight text-foreground">{item.title}</h1>
          <p className="mt-0.5 text-xs text-foreground/50">
            {CATEGORIES[item.category].label}
            {item.year && ` · ${item.year}`}
          </p>
          <div className="mt-2">
            <CreatorCard creator={item.creator} />
          </div>
          <div className="mt-2">
            <VerificationBadge status={item.verificationStatus} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <SaveButton item={item} />
            <DeleteContentButton
              ownerId={itemPost?.author.id ?? item.uploadedBy}
              label="Eliminar obra"
              showText
              confirmationMessage="¿Eliminar esta obra y sus publicaciones, reseñas, comentarios y archivos asociados? Esta acción no se puede deshacer."
              moderationReasonRequired
              onDelete={(reason) => deletePost(item.postId, reason)}
              queryKeys={[
                ["posts"],
                ["featuredPosts"],
                ["userPosts"],
                ["post", item.postId],
                ["itemPost"],
                ["item"],
                ["itemReviews"],
                ["comments"],
                ["itemChildren"],
              ]}
              onDeleted={() => navigate("/")}
            />
            <span className="text-xs text-foreground/50">
              En {item.savesCount} {item.savesCount === 1 ? "lista" : "listas"}
            </span>
          </div>
        </div>
      </div>

      {item.moderationStatus === "pending" && currentUser?.id === item.uploadedBy && (
        <p role="status" className="mb-4 rounded-lg border border-foreground/10 bg-surface p-3 text-sm text-foreground/70">
          Este Rankable Item está pendiente de revisión y aún no es visible para otras personas.
        </p>
      )}

      <section className="mb-4 rounded-xl border border-foreground/10 bg-surface p-4">
        <h2 className="font-semibold text-foreground">Titularidad y monetización</h2>
        {item.monetizationEligible ? (
          <p className="mt-1 text-sm text-green-700">
            Titularidad aprobada y cuenta verificada. Este contenido es elegible para atribución de ingresos cuando se habilite la monetización.
          </p>
        ) : item.ownershipStatus === "disputed" ? (
          <p role="status" className="mt-1 text-sm text-foreground/70">
            Hay una reclamación en disputa. La atribución de ingresos está congelada hasta que administración la resuelva.
          </p>
        ) : item.ownershipStatus === "pending" ? (
          <p role="status" className="mt-1 text-sm text-foreground/70">
            La titularidad fue declarada y está pendiente de revisión administrativa. No se atribuyen ingresos todavía.
          </p>
        ) : item.ownershipStatus === "rejected" ? (
          <p className="mt-1 text-sm text-foreground/70">
            La solicitud de titularidad fue rechazada. Consulta con administración si necesitas más información.
          </p>
        ) : (
          <p className="mt-1 text-sm text-foreground/70">
            Esta obra no tiene titularidad validada; subirla no concede derechos ni atribuye ingresos al uploader.
          </p>
        )}
        {myClaim?.status === "pending" && (
          <p className="mt-2 text-sm text-primary">Tu solicitud está en revisión.</p>
        )}
        {myClaim?.status === "rejected" && myClaim.reviewReason && (
          <p className="mt-2 text-sm text-red-600">Motivo de rechazo: {myClaim.reviewReason}</p>
        )}
        {currentUser && item.moderationStatus === "approved" && !item.monetizationEligible
          && myClaim?.status !== "pending" && myClaim?.status !== "approved" && (
          <button
            type="button"
            onClick={requireAuth(() => setOwnershipFormOpen((open) => !open))}
            className="mt-3 rounded-full border border-primary px-4 py-2 text-sm font-medium text-primary"
          >
            {ownershipFormOpen ? "Cerrar solicitud" : "Solicitar titularidad"}
          </button>
        )}
        {ownershipFormOpen && (
          <form onSubmit={submitOwnershipRequest} className="mt-4 flex flex-col gap-3 border-t border-foreground/10 pt-4">
            <label className="flex flex-col gap-1 text-sm">
              Mi relación con los derechos
              <select
                value={ownershipType}
                onChange={(event) => setOwnershipType(event.target.value as OwnershipClaimInput["ownershipType"])}
                className="rounded border border-foreground/20 bg-background p-2"
              >
                <option value="creator">Soy el creador o titular</option>
                <option value="representative">Soy representante autorizado</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Correo de contacto para la revisión
              <input
                type="email"
                required
                maxLength={254}
                value={ownershipEmail}
                onChange={(event) => setOwnershipEmail(event.target.value)}
                className="rounded border border-foreground/20 bg-background p-2"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Enlace oficial (opcional)
              <input
                type="url"
                pattern="https://.*"
                maxLength={2048}
                value={ownershipLink}
                onChange={(event) => setOwnershipLink(event.target.value)}
                className="rounded border border-foreground/20 bg-background p-2"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Explica tu relación con la obra
              <textarea
                required
                maxLength={2000}
                rows={3}
                value={ownershipExplanation}
                onChange={(event) => setOwnershipExplanation(event.target.value)}
                className="rounded border border-foreground/20 bg-background p-2"
              />
            </label>
            <p className="text-xs text-foreground/60">
              {currentUser?.id === item.uploadedBy && currentUser.isVerified && ownershipType === "creator"
                ? "Como uploader verificado, tu declaración de creador se aprueba automáticamente."
                : "Administración revisará la solicitud; la evidencia adicional se coordina por correo, fuera de RankKings. Para habilitar atribución de ingresos, la cuenta debe estar verificada."}
            </p>
            {ownershipClaim.error && (
              <p role="alert" className="text-sm text-red-500">
                {getErrorMessage(ownershipClaim.error, "No se pudo enviar la solicitud.")}
              </p>
            )}
            <button
              type="submit"
              disabled={ownershipClaim.isPending}
              className="self-start rounded-full bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {ownershipClaim.isPending ? "Enviando…" : "Enviar solicitud"}
            </button>
          </form>
        )}
      </section>

      {item.description && (
        <p className="mb-4 text-sm text-foreground/80">{item.description}</p>
      )}

      {itemPost?.media
        .filter((media) => media.id !== `${itemPost.id}-cover`)
        .map((media) => (
          <div key={media.id} className="mb-3">
            <PostMediaFrame media={media} alt={item.title} expanded />
          </div>
        ))}

      {!itemPostLoading && noItemPost && (
        <Link
          to="/create-post"
          state={{ itemId: item.id }}
          className="mb-4 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-medium text-white"
        >
          Crear publicación para esta obra
        </Link>
      )}
      {itemPostError && !noItemPost && (
        <p role="alert" className="mb-4 text-sm text-red-500">{getErrorMessage(itemPostError)}</p>
      )}

      {/* Puntuaciones: la directa y, si es colección, el promedio de sus hijos */}
      <div className="mb-4 flex gap-3">
        <div className="flex-1 rounded-xl border border-foreground/10 bg-surface p-3">
          <p className="text-xs text-foreground/50">Puntuación</p>
          <p className="flex items-center gap-1.5 text-2xl font-bold text-foreground">
            <Star size={20} className="text-primary" fill="currentColor" />
            {directCount > 0 ? directRating.toFixed(1) : "—"}
          </p>
          <p className="text-xs text-foreground/40">{directCount} puntuaciones</p>
        </div>

        {item.childrenCount > 0 && item.childrenAverageRating !== undefined && (
          <div className="flex-1 rounded-xl border border-foreground/10 bg-surface p-3">
            <p className="text-xs text-foreground/50">
              Promedio de {childrenLabel.toLowerCase()}
            </p>
            <p className="flex items-center gap-1.5 text-2xl font-bold text-foreground">
              <Star size={20} className="text-primary" fill="currentColor" />
              {item.childrenAverageRating.toFixed(1)}
            </p>
            <p className="text-xs text-foreground/40">
              {item.childrenCount} {childrenLabel.toLowerCase()}
            </p>
          </div>
        )}
      </div>

      {/* Interacciones con el ítem (votar, puntuar, comentar, compartir) */}
      {itemPost && (
        <div className="mb-6 rounded-xl border border-foreground/10 bg-surface px-4 pb-4">
          <PostActions
            post={itemPost}
            onToggleVote={() => handlers.onToggleVote(itemPost.id)}
            onRate={(score) => handlers.onRate(itemPost.id, score)}
            onUnrate={() => handlers.onUnrate(itemPost.id)}
            onOpenComments={() => handlers.onOpenComments(itemPost.id)}
            onOpenShare={() => handlers.onOpenShare(itemPost.id)}
          />
        </div>
      )}

      <Tabs<ItemTab> tabs={tabs} active={tab} onChange={setTab} />

      {tab === "reviews" && (
        <>
          {itemPost && (
            <button
              type="button"
              onClick={requireAuth(() => setShowReviewForm(true))}
              className="mt-4 inline-flex rounded-full border border-primary px-4 py-2 text-sm font-medium text-primary"
            >
              Crear reseña
            </button>
          )}
          {itemPost && showReviewForm && (
            <CreateReviewForm
              itemId={item.id}
              postId={itemPost.id}
              onCancel={() => setShowReviewForm(false)}
              onCreated={() => setShowReviewForm(false)}
            />
          )}
          <ReviewList
            reviews={reviews ?? []}
            item={item}
            isLoading={itemPostLoading || reviewsLoading}
            emptyMessage="Todavía no hay reseñas de este ítem."
            errorMessage={reviewsError ? getErrorMessage(reviewsError) : undefined}
            onToggleLike={requireAuth((reviewId: string) => toggleReviewLike.mutate(reviewId))}
          />
        </>
      )}

      {tab === "children" && (
        <ItemChildrenList items={children ?? []} isLoading={childrenLoading} />
      )}

      {tab === "links" && <ExternalLinks links={item.externalLinks} />}

      {tab === "details" && <ItemDetails item={item} />}

      <CommentsPanel key={commentsPostId ?? "closed"} postId={commentsPostId} onClose={() => setCommentsPostId(null)} />
      <SharePanel key={sharePostId ?? "closed"} postId={sharePostId} onClose={() => setSharePostId(null)} />
    </div>
  );
}