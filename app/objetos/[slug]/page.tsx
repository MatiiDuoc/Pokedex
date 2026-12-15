import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Package, Sparkles } from 'lucide-react';
import ItemLocationsPanel, {
  type ItemGameLocations,
} from '@/components/ItemLocationsPanel';
import {
  getGameNamesForDescription,
  isItemAvailableInGame,
} from '@/lib/reference';
import {
  ITEM_GAMES,
  MAIN_GAMES,
  getVersionGroupLabel,
} from '@/lib/reference-games';
import {
  getPokemonDisplayName,
  getPokemonSpriteUrl,
} from '@/lib/pokemon-names';
import {
  getItemBySlug,
  getItemLocationData,
  getItemLocationsForGame,
  versionsData,
} from '@/services/referenceData';

export const revalidate = 604800;

interface ItemPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ juego?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: ItemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getItemBySlug(slug);
  if (!item) return { title: 'Objeto no encontrado' };

  return {
    title: `${item.name}: objeto Pokémon`,
    description:
      item.effect ||
      `Efecto, categoría y disponibilidad del objeto ${item.name} en los juegos Pokémon.`,
    alternates: { canonical: `/objetos/${item.slug}` },
  };
}

export default async function ItemDetailPage({
  params,
  searchParams,
}: ItemPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const item = getItemBySlug(slug);
  if (!item) notFound();

  const locationData = getItemLocationData(item.slug);
  const availableGames = ITEM_GAMES.filter((game) => {
    if (isItemAvailableInGame(item, game)) return true;
    const { acquisitions, heldBy } = getItemLocationsForGame(item.slug, game);
    return acquisitions.length > 0 || heldBy.length > 0;
  });
  const gamesWithLocations: ItemGameLocations[] = ITEM_GAMES.map((game) => {
    const { acquisitions, heldBy } = getItemLocationsForGame(item.slug, game);
    return {
      slug: game.slug,
      label: game.shortTitle,
      generation: game.generation,
      acquisitions,
      heldBy,
    };
  }).filter(
    (game) =>
      game.acquisitions.length > 0 ||
      game.heldBy.length > 0 ||
      availableGames.some((entry) => entry.slug === game.slug)
  );

  const rawGame = Array.isArray(query.juego) ? query.juego[0] : query.juego;
  const requestedLocationGame = rawGame
    ? gamesWithLocations.find((entry) => entry.slug === rawGame)
    : undefined;
  const gamesWithDataReversed = [...gamesWithLocations].reverse();
  const defaultLocationGame =
    requestedLocationGame ??
    gamesWithDataReversed.find(
      (entry) =>
        entry.slug !== 'cobbleverse' &&
        (entry.acquisitions.length > 0 || entry.heldBy.length > 0)
    ) ??
    gamesWithDataReversed.find(
      (entry) => entry.acquisitions.length > 0 || entry.heldBy.length > 0
    ) ??
    gamesWithLocations[gamesWithLocations.length - 1];

  const descriptionsNewestFirst = item.descriptions;
  const isEnglishEffect = item.effectLanguage === 'en';
  const evolutions = locationData?.evolutions ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-amber-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <nav aria-label="Migas de pan" className="mb-4 text-sm text-gray-500">
          <Link href="/objetos" className="font-semibold hover:text-red-600">
            Objetos
          </Link>
          <span className="mx-2 text-gray-300">/</span>
          <span className="font-semibold text-gray-800">{item.name}</span>
        </nav>

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-600 p-6 text-white shadow-2xl sm:p-8">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/15 blur-2xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-widest">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1">
                  <Package className="h-3.5 w-3.5" />
                  Objeto
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1">
                  {item.categoryLabel}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1">
                  {item.pocketLabel}
                </span>
              </div>
              <h1 className="mt-3 text-4xl font-black sm:text-5xl">
                {item.name}
              </h1>
              {item.nameEn !== item.name && (
                <p className="mt-1 text-sm font-semibold text-white/75">
                  {item.nameEn}
                </p>
              )}
            </div>
            <div className="flex h-20 w-20 flex-none items-center justify-center rounded-2xl bg-white/15 backdrop-blur sm:h-24 sm:w-24">
              <Sparkles className="h-10 w-10 text-white/90" />
            </div>
          </div>
          <p className="relative mt-4 max-w-3xl rounded-2xl bg-white/15 p-4 text-base font-semibold leading-relaxed text-white backdrop-blur">
            {item.effect || 'Sin descripción disponible.'}
            {isEnglishEffect && (
              <span className="ml-2 text-xs font-bold text-white/75">
                (descripción en inglés)
              </span>
            )}
          </p>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-gray-900">
                Qué hace {item.name}
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Efecto y descripción oficial del objeto.
              </p>
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-gray-800">
                {item.effect || 'Sin descripción disponible.'}
                {isEnglishEffect && (
                  <span className="ml-1 text-[10px] font-semibold text-gray-500">
                    (en inglés)
                  </span>
                )}
              </p>
              {item.generations.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-xs font-black uppercase tracking-wide text-gray-500">
                    Disponible por generación
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.generations.map((generation) => (
                      <span
                        key={generation}
                        className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-700"
                      >
                        Gen {generation}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <ItemLocationsPanel
              itemName={item.name}
              games={gamesWithLocations}
              initialGameSlug={defaultLocationGame?.slug ?? ''}
              versionNames={versionsData.names}
            />

            {evolutions.length > 0 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="text-xl font-black text-gray-900">
                  Evoluciones con {item.name}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Pokémon que evolucionan o cambian de forma usando este objeto.
                </p>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {evolutions.map((evolution, index) => (
                    <li
                      key={`${evolution.fromId ?? 0}-${evolution.toId}-${evolution.kind}-${index}`}
                      className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-2.5"
                    >
                      {evolution.fromId && (
                        <>
                          <Link
                            href={`/pokedex/${evolution.fromId}`}
                            className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-gray-800 hover:text-red-600"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={getPokemonSpriteUrl(evolution.fromId)}
                              alt=""
                              loading="lazy"
                              className="h-9 w-9 flex-none object-contain"
                            />
                            <span className="truncate">
                              {getPokemonDisplayName(evolution.fromId)}
                            </span>
                          </Link>
                          <span className="flex-none text-xs font-black text-gray-400">
                            →
                          </span>
                        </>
                      )}
                      <Link
                        href={`/pokedex/${evolution.toId}`}
                        className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-gray-800 hover:text-red-600"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getPokemonSpriteUrl(evolution.toId)}
                          alt=""
                          loading="lazy"
                          className="h-9 w-9 flex-none object-contain"
                        />
                        <span className="truncate">
                          {getPokemonDisplayName(evolution.toId)}
                        </span>
                      </Link>
                      {evolution.kind !== 'evolution' && (
                        <span className="ml-auto flex-none rounded-full bg-purple-100 px-2 py-0.5 text-[9px] font-bold text-purple-700">
                          {evolution.kind === 'mega' ? 'Mega' : 'Restaura'}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-gray-900">
                Descripción por juego
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                El texto oficial puede cambiar entre versiones.
              </p>
              {descriptionsNewestFirst.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {descriptionsNewestFirst.map((description, index) => {
                    const gameLabels = getGameNamesForDescription(
                      description.versionGroups,
                      MAIN_GAMES
                    );
                    const labels =
                      gameLabels.length > 0
                        ? gameLabels
                        : description.versionGroups.map(getVersionGroupLabel);
                    const isCurrent =
                      description.text === item.effect &&
                      description.language === item.effectLanguage;
                    const exampleGame = MAIN_GAMES.find((game) =>
                      description.versionGroups.includes(game.versionGroup)
                    );
                    return (
                      <li
                        key={`${description.language}-${description.text}-${index}`}
                        className={`rounded-xl border p-4 ${
                          isCurrent
                            ? 'border-amber-300 bg-amber-50'
                            : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              <Sparkles className="h-3 w-3" />
                              Descripción actual
                            </span>
                          )}
                          {description.language === 'en' && (
                            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-600">
                              Inglés
                            </span>
                          )}
                          <span className="text-[10px] font-bold uppercase tracking-wide text-gray-500">
                            {labels.join(' · ')}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-gray-700">
                          {description.text}
                        </p>
                        {exampleGame && (
                          <Link
                            href={`/objetos?juego=${exampleGame.slug}`}
                            className="mt-2 inline-block text-[10px] font-bold text-red-600 hover:text-red-700"
                          >
                            Ver objetos de {exampleGame.shortTitle} →
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  No hay descripciones por juego registradas para este objeto.
                </p>
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-900">Datos</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Categoría</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {item.categoryLabel}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Bolsa</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {item.pocketLabel}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Precio base</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {item.cost && item.cost > 0
                      ? `${item.cost.toLocaleString('es-ES')} ₽`
                      : 'No se vende'}
                  </dd>
                </div>
                {item.flingPower !== null && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-gray-500">Potencia de lanzamiento</dt>
                    <dd className="text-right font-semibold text-gray-900">
                      {item.flingPower}
                    </dd>
                  </div>
                )}
                {item.nameEn !== item.name && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-gray-500">Inglés</dt>
                    <dd className="text-right font-semibold text-gray-900">
                      {item.nameEn}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-900">
                Disponible en ({availableGames.length})
              </h2>
              {availableGames.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {availableGames.map((game) => (
                    <Link
                      key={game.slug}
                      href={`/objetos/${item.slug}?juego=${game.slug}`}
                      className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-bold text-gray-700 transition hover:bg-red-50 hover:text-red-700"
                    >
                      {game.shortTitle}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-gray-600">
                  PokeAPI no registra este objeto como disponible en los juegos
                  principales.
                </p>
              )}
              <p className="mt-3 text-[11px] leading-relaxed text-gray-500">
                Pulsa un juego para ver su catálogo de objetos con las
                descripciones de esa versión.
              </p>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-900">Acciones</h2>
              <div className="mt-3 flex flex-col gap-2">
                <Link
                  href="/objetos"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-red-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Volver a objetos
                </Link>
                {availableGames[0] && (
                  <Link
                    href={`/mt/${availableGames[0].slug}`}
                    className="rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-200"
                  >
                    Ver MT y MO de {availableGames[0].shortTitle}
                  </Link>
                )}
                <Link
                  href="/habilidades"
                  className="rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-200"
                >
                  Ver habilidades
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
