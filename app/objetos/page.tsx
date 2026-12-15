import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import ItemFilterForm from '@/components/ItemFilterForm';
import {
  ITEM_GAME_OPTIONS,
  getItemGameBySlug,
} from '@/lib/reference-games';
import { getItemDescriptionForGame } from '@/lib/reference';
import {
  getItemGameLocationSummary,
  itemCategories,
  queryItems,
} from '@/services/referenceData';

export const revalidate = 604800;

export const metadata: Metadata = {
  title: 'Objetos Pokémon: efectos, uso y disponibilidad por juego',
  description:
    'Consulta qué hace cada objeto Pokémon, sus efectos, categoría, precio, descripción según el juego y en qué juegos está disponible.',
  alternates: { canonical: '/objetos' },
};

interface ItemsPageProps {
  searchParams: Promise<{
    q?: string | string[];
    juego?: string | string[];
    categoria?: string | string[];
    pagina?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

function buildPageHref(
  base: { query: string; game: string; category: string },
  page: number
): string {
  const params = new URLSearchParams();
  if (base.query) params.set('q', base.query);
  if (base.game) params.set('juego', base.game);
  if (base.category) params.set('categoria', base.category);
  if (page > 1) params.set('pagina', String(page));
  const queryString = params.toString();
  return queryString ? `/objetos?${queryString}` : '/objetos';
}

function getVisiblePages(current: number, total: number): Array<number | '...'> {
  if (total <= 6) return Array.from({ length: total }, (_, index) => index + 1);
  const pages: Array<number | '...'> = [1];
  if (current > 3) pages.push('...');
  for (
    let page = Math.max(2, current - 1);
    page <= Math.min(total - 1, current + 1);
    page += 1
  ) {
    pages.push(page);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

export default async function ItemsPage({ searchParams }: ItemsPageProps) {
  const raw = await searchParams;
  const query = firstValue(raw.q).slice(0, 80);
  const rawGame = firstValue(raw.juego);
  const gameFromParam = rawGame ? getItemGameBySlug(rawGame) : undefined;
  const gameSlug = gameFromParam?.slug ?? '';
  const rawCategory = firstValue(raw.categoria);
  const category = itemCategories.some((entry) => entry.slug === rawCategory)
    ? rawCategory
    : '';
  const parsedPage = Number.parseInt(firstValue(raw.pagina), 10);
  const requestedPage = Number.isFinite(parsedPage) ? parsedPage : 1;

  const result = queryItems({
    gameSlug,
    query,
    category,
    page: requestedPage,
    pageSize: 48,
  });

  const activeGame = result.game;
  const base = { query, game: gameSlug, category };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-red-600">
              Referencia
            </p>
            <h1 className="mt-2 text-4xl font-black text-gray-900">
              Objetos Pokémon
            </h1>
            <p className="mt-2 max-w-3xl text-gray-600">
              Qué hace cada objeto, cuánto cuesta, cómo cambia su descripción
              según el juego y en qué juegos está disponible.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/habilidades"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              Habilidades
            </Link>
            <Link
              href="/mt"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              MT y MO
            </Link>
          </div>
        </div>

        <ItemFilterForm
          key={`${query}|${gameSlug}|${category}`}
          games={ITEM_GAME_OPTIONS}
          categories={itemCategories}
          initialQuery={query}
          initialGame={gameSlug}
          initialCategory={category}
        />

        {activeGame && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p>
              Mostrando objetos disponibles en{' '}
              <strong>{activeGame.title}</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/mt/${activeGame.slug}`}
                className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-amber-900 shadow-sm transition hover:bg-amber-100"
              >
                MT y MO de {activeGame.shortTitle}
              </Link>
              <Link
                href={`/guias/${activeGame.slug}`}
                className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-amber-900 shadow-sm transition hover:bg-amber-100"
              >
                Guía del juego
              </Link>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-gray-500">
            {result.total} {result.total === 1 ? 'objeto' : 'objetos'}
            {query ? ` para “${query}”` : ''}
            {category
              ? ` en la categoría ${
                  itemCategories.find((entry) => entry.slug === category)
                    ?.label ?? category
                }`
              : ''}
            {result.totalPages > 1
              ? ` · página ${result.page} de ${result.totalPages}`
              : ''}
          </p>
          <Link
            href="/objetos"
            className="text-xs font-bold text-red-600 hover:text-red-700"
          >
            Ver catálogo completo
          </Link>
        </div>

        {result.items.length > 0 ? (
          <>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((item) => {
                const gameDescription = activeGame
                  ? getItemDescriptionForGame(item, activeGame)
                  : null;
                const text = gameDescription?.text ?? item.effect;
                const language = gameDescription?.language ?? item.effectLanguage;
                const locationSummary = activeGame
                  ? getItemGameLocationSummary(item.slug, activeGame)
                  : null;
                return (
                  <Link
                    key={item.slug}
                    href={`/objetos/${item.slug}`}
                    className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-black text-gray-900">
                        {item.name}
                      </h2>
                      <span className="flex-none rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">
                        {item.categoryLabel}
                      </span>
                    </div>
                    {item.nameEn !== item.name && (
                      <p className="mt-0.5 text-xs font-semibold text-gray-400">
                        {item.nameEn}
                      </p>
                    )}
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">
                      {text || 'Sin descripción disponible.'}
                      {language === 'en' && (
                        <span className="ml-1 text-[10px] font-semibold text-gray-400">
                          (en inglés)
                        </span>
                      )}
                    </p>
                    {locationSummary &&
                      (locationSummary.acquisitionCount > 0 ||
                        locationSummary.heldByCount > 0) && (
                        <p className="mt-2 flex items-start gap-1.5 text-[11px] font-semibold leading-snug text-amber-800">
                          <MapPin className="mt-0.5 h-3 w-3 flex-none" />
                          <span>
                            {locationSummary.firstLocation
                              ? `Dónde encontrarlo: ${locationSummary.firstLocation}`
                              : locationSummary.heldByCount > 0
                                ? `Lo llevan ${locationSummary.heldByCount} Pokémon salvajes`
                                : 'Con ubicaciones registradas'}
                            {locationSummary.acquisitionCount > 1
                              ? ` (+${locationSummary.acquisitionCount - 1} más)`
                              : ''}
                          </span>
                        </p>
                      )}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] font-bold text-gray-500">
                      <span className="rounded-full bg-gray-100 px-2 py-0.5">
                        {item.pocketLabel}
                      </span>
                      {item.generations.length > 0 && (
                        <span>
                          Gen {item.generations[0]}
                          {item.generations.length > 1
                            ? `–${item.generations[item.generations.length - 1]}`
                            : ''}
                        </span>
                      )}
                      <span className="ml-auto text-red-600">Ver ficha →</span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {result.totalPages > 1 && (
              <nav
                aria-label="Paginación de objetos"
                className="mt-8 flex flex-wrap items-center justify-center gap-2"
              >
                {result.page > 1 && (
                  <Link
                    href={buildPageHref(base, result.page - 1)}
                    className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
                  >
                    Anterior
                  </Link>
                )}
                {getVisiblePages(result.page, result.totalPages).map(
                  (page, index) =>
                    page === '...' ? (
                      <span
                        key={`ellipsis-${index}`}
                        className="px-1 text-gray-400"
                      >
                        …
                      </span>
                    ) : (
                      <Link
                        key={page}
                        href={buildPageHref(base, page)}
                        aria-current={page === result.page ? 'page' : undefined}
                        className={`min-w-10 rounded-lg px-3 py-2 text-center text-sm font-bold transition ${
                          page === result.page
                            ? 'bg-red-600 text-white'
                            : 'bg-white text-gray-700 shadow-sm hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </Link>
                    )
                )}
                {result.page < result.totalPages && (
                  <Link
                    href={buildPageHref(base, result.page + 1)}
                    className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
                  >
                    Siguiente
                  </Link>
                )}
              </nav>
            )}
          </>
        ) : (
          <p className="mt-4 rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600 shadow-sm">
            No hay objetos que coincidan con la búsqueda o los filtros
            seleccionados.
          </p>
        )}
      </div>
    </div>
  );
}
