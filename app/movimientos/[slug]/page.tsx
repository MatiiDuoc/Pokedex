import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Sparkles } from 'lucide-react';
import MoveLearnersPanel from '@/components/MoveLearnersPanel';
import { getTypeLabel, TYPE_COLORS } from '@/lib/pokemon';
import {
  MAIN_GAMES,
  getMachineGameBySlug,
  getVersionGroupLabel,
} from '@/lib/reference-games';
import { DAMAGE_CLASS_LABELS } from '@/lib/reference';
import {
  getMoveBySlug,
  getMoveLearners,
  getGamesForMove,
  getMachinesTeachingMove,
} from '@/services/referenceData';

export const revalidate = 604800;

interface MovePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ juego?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: MovePageProps): Promise<Metadata> {
  const { slug } = await params;
  const move = getMoveBySlug(slug);
  if (!move) return { title: 'Movimiento no encontrado' };

  const description =
    move.effect ||
    `Consulta qué hace el movimiento ${move.name}, sus estadísticas y qué Pokémon lo aprenden.`;
  return {
    title: `${move.name}: movimiento Pokémon`,
    description,
    alternates: { canonical: `/movimientos/${move.slug}` },
  };
}

export default async function MoveDetailPage({
  params,
  searchParams,
}: MovePageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const move = getMoveBySlug(slug);
  if (!move) notFound();

  const availableSlugs = getGamesForMove(move.slug);
  const availableGames = availableSlugs
    .map((gameSlug) => getMachineGameBySlug(gameSlug))
    .filter((game): game is NonNullable<typeof game> => Boolean(game));

  const rawGame = Array.isArray(query.juego) ? query.juego[0] : query.juego;
  const requestedGame = rawGame ? getMachineGameBySlug(rawGame) : undefined;
  const availableMainGames = availableGames.filter((game) => game.isMainSeries);
  const initialGame =
    requestedGame &&
    (availableGames.length === 0 ||
      availableGames.some((game) => game.slug === requestedGame.slug))
      ? requestedGame
      : availableMainGames.length > 0
        ? availableMainGames[availableMainGames.length - 1]
        : availableGames.length > 0
          ? availableGames[availableGames.length - 1]
          : MAIN_GAMES[MAIN_GAMES.length - 1];

  const optionGames =
    availableGames.length > 0
      ? availableGames
      : MAIN_GAMES.filter((game) => game.generation >= move.generation);

  const gamesForSelect = optionGames.map((game) => ({
    slug: game.slug,
    label: game.shortTitle,
  }));

  const initialData = getMoveLearners(move.slug, initialGame);
  const machinesTeaching = getMachinesTeachingMove(move.slug);
  const isCurrentDescription = (description: {
    text: string;
    language: string;
  }) =>
    description.text === move.effect &&
    description.language === move.effectLanguage;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <nav aria-label="Migas de pan" className="mb-4 text-sm text-gray-500">
          <Link href="/movimientos" className="font-semibold hover:text-red-600">
            Movimientos
          </Link>
          <span className="mx-2 text-gray-300">/</span>
          <span className="font-semibold text-gray-800">{move.name}</span>
        </nav>

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-red-600 to-rose-600 p-6 text-white shadow-2xl sm:p-8">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/15 blur-2xl" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-widest">
              <span className="rounded-full bg-white/20 px-3 py-1">
                Movimiento
              </span>
              <span className="rounded-full bg-white/20 px-3 py-1">
                Gen {move.generation}
              </span>
              <span
                className={`rounded-full px-3 py-1 ${
                  TYPE_COLORS[move.type] ?? 'bg-gray-400'
                }`}
              >
                {getTypeLabel(move.type)}
              </span>
              <span className="rounded-full bg-white/20 px-3 py-1">
                {DAMAGE_CLASS_LABELS[move.damageClass] ?? move.damageClass}
              </span>
            </div>
            <h1 className="mt-3 text-4xl font-black sm:text-5xl">
              {move.name}
            </h1>
            {move.nameEn !== move.name && (
              <p className="mt-1 text-sm font-semibold text-white/75">
                {move.nameEn}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-white/15 px-3 py-1.5">
                Potencia: {move.power ?? '—'}
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1.5">
                Precisión: {move.accuracy ?? '—'}
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1.5">
                PP: {move.pp ?? '—'}
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1.5">
                Prioridad: {move.priority}
              </span>
            </div>
            <p className="mt-4 max-w-3xl rounded-2xl bg-white/15 p-4 text-base font-semibold leading-relaxed text-white backdrop-blur">
              {move.effect || 'Sin descripción disponible.'}
              {move.effectLanguage === 'en' && (
                <span className="ml-2 text-xs font-bold text-white/75">
                  (descripción en inglés)
                </span>
              )}
            </p>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-gray-900">
                Qué hace {move.name}
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Descripción oficial según el juego o la generación.
              </p>
              {move.descriptions.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {move.descriptions.map((description, index) => {
                    const games = MAIN_GAMES.filter((game) =>
                      description.versionGroups.includes(game.versionGroup)
                    ).map((game) => game.shortTitle);
                    const labels =
                      games.length > 0
                        ? games
                        : description.versionGroups.map(getVersionGroupLabel);
                    const isCurrent = isCurrentDescription(description);
                    return (
                      <li
                        key={`${description.language}-${description.text}-${index}`}
                        className={`rounded-xl border p-4 ${
                          isCurrent
                            ? 'border-orange-200 bg-orange-50'
                            : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-2 py-0.5 text-[10px] font-bold text-white">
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
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  No hay descripciones por juego registradas para este
                  movimiento.
                </p>
              )}
            </section>

            <MoveLearnersPanel
              key={`${move.slug}-${initialData.game.slug}`}
              moveSlug={move.slug}
              moveName={move.name}
              games={gamesForSelect}
              initialData={initialData}
            />
          </div>

          <aside className="min-w-0 space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-900">Datos</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Tipo</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {getTypeLabel(move.type)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Categoría</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {DAMAGE_CLASS_LABELS[move.damageClass] ?? move.damageClass}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Potencia</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {move.power ?? '—'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Precisión</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {move.accuracy ?? '—'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">PP</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {move.pp ?? '—'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Prioridad</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {move.priority}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Generación</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {move.generation}
                  </dd>
                </div>
                {move.nameEn !== move.name && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-gray-500">Inglés</dt>
                    <dd className="text-right font-semibold text-gray-900">
                      {move.nameEn}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-900">
                MT, MO y DT que lo enseñan
              </h2>
              {machinesTeaching.length > 0 ? (
                <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1">
                  {machinesTeaching.map((machine) => (
                    <li key={`${machine.gameSlug}-${machine.machineSlug}`}>
                      <Link
                        href={`/mt/${machine.gameSlug}#machine-${machine.machineSlug}`}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-red-50 hover:text-red-700"
                      >
                        <span className="min-w-0 truncate">
                          {machine.gameTitle}
                        </span>
                        <span className="flex-none rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-black text-red-700">
                          {machine.code}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-gray-600">
                  Ninguna máquina registrada enseña este movimiento.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-900">
                Seguir explorando
              </h2>
              <div className="mt-3 flex flex-col gap-2">
                <Link
                  href="/movimientos"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-200"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Todos los movimientos
                </Link>
                <Link
                  href="/habilidades"
                  className="rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-200"
                >
                  Ver habilidades
                </Link>
                <Link
                  href="/objetos"
                  className="rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-200"
                >
                  Ver objetos
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
