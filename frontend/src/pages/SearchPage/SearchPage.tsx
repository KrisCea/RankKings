import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getItems } from "../../features/items/api";
import RankableItemSummary from "../../features/posts/components/RankableItemSummary";
import { getErrorMessage } from "../../lib/errors";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const results = useQuery({
    queryKey: ["catalogSearch", query],
    queryFn: () => getItems(query),
    enabled: Boolean(query),
  });

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    setSearchParams(value ? { q: value } : {});
  }

  return (
    <section className="mx-auto min-h-[50vh] max-w-3xl">
      <h1 className="mb-1 text-2xl font-bold text-foreground">Resultados de búsqueda</h1>
      <form key={query} onSubmit={submitSearch} role="search" className="mb-5 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Buscar obras"
          placeholder="Título de una obra…"
          className="min-w-0 flex-1 rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
        />
        <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">
          Buscar
        </button>
      </form>
      {query && <p className="mb-5 text-sm text-foreground/60">Resultados para “{query}”</p>}
      {results.isLoading && <p role="status" className="py-10 text-center">Buscando…</p>}
      {results.isError && (
        <p role="alert" className="py-8 text-center text-sm text-red-500">
          No se pudo completar la búsqueda: {getErrorMessage(results.error)}
        </p>
      )}
      {!results.isLoading && !results.isError && query && results.data?.length === 0 && (
        <p className="rounded-xl border border-dashed border-foreground/20 p-8 text-center text-sm text-foreground/60">
          No encontramos obras para esa búsqueda.
        </p>
      )}
      {results.data && results.data.length > 0 && (
        <ul className="flex flex-col gap-3">
          {results.data.map((item) => (
            <li key={item.id}>
              <div data-theme={item.category}>
                <RankableItemSummary item={item} />
              </div>
              <Link to={`/${item.category}`} className="ml-3 mt-1 inline-block text-xs text-primary hover:underline">
                Ver categoría
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
