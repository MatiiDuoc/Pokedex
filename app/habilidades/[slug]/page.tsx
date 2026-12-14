import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { getVersionGroupLabel, MAIN_GAMES } from '@/lib/reference-games';
import {
  getPokemonDisplayName,
  getPokemonSpriteUrl,
} from '@/lib/pokemon-names';
import { formatDexNumber } from '@/lib/pokemon';
import { getAbilityBySlug } from '@/services/referenceData';
import type { AbilityPokemonEntry } from '@/types/reference';

export const revalidate = 604800;

interface AbilityPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: AbilityPageProps): Promise<Metadata> {
  const { slug } = await params;
  const ability = getAbilityBySlug(slug);
  if (!ability) return { title: 'Habilidad no encontrada' };

  const description =
    ability.effect ||
    `Consulta qué hace la habilidad ${ability.name} y qué Pokémon pueden tenerla.`;
  return {
    title: `${ability.name}: habilidad Pokémon`,
    description,
    alternates: { canonical: `/habilidades/${ability.slug}` },
  };
}

function PokemonAbilityGrid({
  pokemon,
  badge,
}: {
  pokemon: AbilityPokemonEntry[];
  badge?: string;
}) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
      {pokemon.map((entry) => (
        <li key={entry.id}>
          <Link
            href={`/pokedex/${entry.id}`}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 transition hover:border-red-200 hover:bg-red-50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getPokemonSpriteUrl(entry.id)}
              alt=""
              loading="lazy"
              className="h-11 w-11 flex-none object-contain"
            />
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold text-gray-900">
                {getPokemonDisplayName(entry.id)}
              </span>
              <span className="block text-[10px] text-gray-500">
                {formatDexNumber(entry.id)}
              </span>
              {badge && (
                <span className="mt-0.5 inline-block rounded-full bg-purple-100 px-1.5 py-0.5 text-[9px] font-bold text-purple-700">
                  {badge}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function AbilityDetailPage({ params }: AbilityPageProps) {
  const { slug } = await params;
  const ability = getAbilityBySlug(slug);
  if (!ability) notFound();

  const normalPokemon = ability.pokemon.filter((entry) => !entry.hidden);
  const hiddenPokemon = ability.pokemon.filter((entry) => entry.hidden);
  const descriptionsNewestFirst = ability.descriptions;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <nav aria-label="Migas de pan" className="mb-4 text-sm text-gray-500">
          <Link href="/habilidades" className="font-semibold hover:text-red-600">
            Habilidades
          </Link>
          <span className="mx-2 text-gray-300">/</span>
          <span className="font-semibold text-gray-800">{ability.name}</span>
        </nav>

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-700 via-fuchsia-600 to-red-500 p-6 text-white shadow-2xl sm:p-8">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/15 blur-2xl" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-widest">
              <span className="rounded-full bg-white/20 px-3 py-1">
                Habilidad
              </span>
              <span className="rounded-full bg-white/20 px-3 py-1">
                Gen {ability.generation}
              </span>
            </div>
            <h1 className="mt-3 text-4xl font-black sm:text-5xl">
              {ability.name}
            </h1>
            {ability.nameEn !== ability.name && (
              <p className="mt-1 text-sm font-semibold text-white/75">
                {ability.nameEn}
              </p>
            )}
            <p className="mt-4 max-w-3xl rounded-2xl bg-white/15 p-4 text-base font-semibold leading-relaxed text-white backdrop-blur">
              {ability.effect || 'Sin descripción disponible.'}
              {ability.effectLanguage === 'en' && (
                <span className="ml-2 text-xs font-bold text-white/75">
                  (descripción en inglés)
                </span>
              )}
            </p>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-gray-900">
                Qué hace {ability.name}
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Descripción oficial según el juego o generación.
              </p>
              <ul className="mt-4 space-y-3">
                {descriptionsNewestFirst.map((description, index) => {
                  const games = MAIN_GAMES.filter((game) =>
                    description.versionGroups.includes(game.versionGroup)
                  ).map((game) => game.shortTitle);
                  const labels =
                    games.length > 0
                      ? games
                      : description.versionGroups.map(getVersionGroupLabel);
                  const isCurrent =
                    description.text === ability.effect &&
                    description.language === ability.effectLanguage;
                  return (
                    <li
                      key={`${description.language}-${description.text}-${index}`}
                      className={`rounded-xl border p-4 ${
                        isCurrent
                          ? 'border-red-200 bg-red-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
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
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-gray-900">
                Pokémon con esta habilidad
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                {ability.pokemon.length}{' '}
                {ability.pokemon.length === 1 ? 'especie' : 'especies'} en la
                Pokédex Nacional.
              </p>
              {ability.pokemon.length === 0 ? (
                <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  PokeAPI todavía no asocia esta habilidad con especies del
                  Pokédex Nacional; puede pertenecer a formas especiales o a
                  contenido muy reciente.
                </p>
              ) : (
                <div className="mt-4 space-y-5">
                  {normalPokemon.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-gray-500">
                        Habilidad normal ({normalPokemon.length})
                      </h3>
                      <PokemonAbilityGrid pokemon={normalPokemon} />
                    </div>
                  )}
                  {hiddenPokemon.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-purple-600">
                        Habilidad oculta ({hiddenPokemon.length})
                      </h3>
                      <PokemonAbilityGrid
                        pokemon={hiddenPokemon}
                        badge="Oculta"
                      />
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-900">Datos</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Nombre en español</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {ability.name}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Nombre en inglés</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {ability.nameEn}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Generación</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {ability.generation}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-gray-500">Pokémon</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    {ability.pokemon.length}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-900">Seguir explorando</h2>
              <div className="mt-3 flex flex-col gap-2">
                <Link
                  href="/habilidades"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-200"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Todas las habilidades
                </Link>
                <Link
                  href="/mt"
                  className="rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-200"
                >
                  Ver MT, MO y DT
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
