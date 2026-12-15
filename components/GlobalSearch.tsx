'use client';

import Link from 'next/link';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Disc3, Package, Sparkles, Zap } from 'lucide-react';
import {
  LEGENDARY_FILTERS,
  TYPE_COLORS,
  TYPE_LABELS,
  formatDexNumber,
  formatPokemonName,
  getGenerationFromId,
  getLegendaryLabel,
  getTypeLabel,
  type LegendaryCategory,
} from '@/lib/pokemon';
import { getVersionGroupInfo } from '@/data/versionGroups';
import { useTypeFilter } from '@/lib/useTypeFilter';
import type { GameGuide } from '@/types/game';
import type { PokemonIndexEntry } from '@/types/pokemon';
import {
  DAMAGE_CLASS_LABELS,
  normalizeSearchText,
} from '@/lib/reference';
import type {
  SearchAbilityResult,
  SearchItemResult,
  SearchMachineResult,
  SearchMoveResult,
} from '@/types/reference';

interface GlobalSearchProps {
  pokemon: PokemonIndexEntry[];
  games: GameGuide[];
  initialQuery: string;
  initialType: string;
  initialGeneration: string;
}

interface ReferenceResults {
  abilities: SearchAbilityResult[];
  moves: SearchMoveResult[];
  machines: SearchMachineResult[];
  items: SearchItemResult[];
  pokemonIds: number[];
}

type ReferenceState = ReferenceResults & { query: string };

const EMPTY_REFERENCE: ReferenceResults = {
  abilities: [],
  moves: [],
  machines: [],
  items: [],
  pokemonIds: [],
};

const EMPTY_REFERENCE_STATE: ReferenceState = {
  query: '',
  ...EMPTY_REFERENCE,
};

const KIND_LABELS = { tm: 'MT', hm: 'MO', tr: 'DT' } as const;

export default function GlobalSearch({
  pokemon,
  games,
  initialQuery,
  initialType,
  initialGeneration,
}: GlobalSearchProps) {
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(initialType);
  const [generation, setGeneration] = useState(initialGeneration);
  const [legendary, setLegendary] = useState<LegendaryCategory | ''>('');
  const [category, setCategory] = useState('all');
  const [shiny, setShiny] = useState(false);
  const [referenceState, setReferenceState] = useState<ReferenceState>(
    EMPTY_REFERENCE_STATE
  );
  const [referenceLoading, setReferenceLoading] = useState(false);

  const deferredQuery = useDeferredValue(
    normalizeSearchText(query.trim())
  );
  const trimmedQuery = query.trim();
  const { names: typeNames, loading: typeLoading } = useTypeFilter(type);

  useEffect(() => {
    if (!trimmedQuery) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setReferenceLoading(true);
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}&limit=12`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error('Búsqueda no disponible');
        const data = (await response.json()) as Partial<
          ReferenceResults & {
            pokemon: Array<{ id: number }>;
          }
        >;
        setReferenceState({
          query: trimmedQuery,
          abilities: data.abilities ?? [],
          moves: data.moves ?? [],
          machines: data.machines ?? [],
          items: data.items ?? [],
          pokemonIds: (data.pokemon ?? []).map((entry) => entry.id),
        });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          setReferenceState({
            query: trimmedQuery,
            ...EMPTY_REFERENCE,
          });
        }
      } finally {
        if (!controller.signal.aborted) setReferenceLoading(false);
      }
    }, 200);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [trimmedQuery]);

  const reference =
    referenceState.query === trimmedQuery
      ? referenceState
      : EMPTY_REFERENCE;
  const showReferenceLoading =
    Boolean(trimmedQuery) &&
    (referenceLoading || referenceState.query !== trimmedQuery);
  const matchedAbilityPokemonIds = useMemo(
    () => new Set(reference.pokemonIds),
    [reference.pokemonIds]
  );

  const filteredPokemon = useMemo(() => {
    return pokemon
      .filter((entry) => {
        const matchesQuery =
          deferredQuery === '' ||
          normalizeSearchText(entry.name).includes(deferredQuery) ||
          normalizeSearchText(formatPokemonName(entry.name)).includes(
            deferredQuery
          ) ||
          entry.id.toString().includes(deferredQuery) ||
          matchedAbilityPokemonIds.has(entry.id);
        const matchesGeneration =
          generation === '' || getGenerationFromId(entry.id) === Number(generation);
        const matchesType =
          type === '' || typeNames === null || typeNames.has(entry.name);
        const matchesLegendary =
          legendary === '' || entry.legendaryCategory === legendary;

        return matchesQuery && matchesGeneration && matchesType && matchesLegendary;
      })
      .slice(0, 60);
  }, [
    pokemon,
    deferredQuery,
    generation,
    type,
    typeNames,
    legendary,
    matchedAbilityPokemonIds,
  ]);

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const haystack = normalizeSearchText(
        `${game.title} ${game.shortTitle} ${game.region}`
      );
      const matchesQuery =
        deferredQuery === '' || haystack.includes(deferredQuery);
      const matchesCategory =
        category === 'all' || (game.category ?? 'main') === category;

      return matchesQuery && matchesCategory;
    });
  }, [games, deferredQuery, category]);

  const hasReferenceResults =
    reference.abilities.length > 0 ||
    reference.moves.length > 0 ||
    reference.machines.length > 0 ||
    reference.items.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-red-600">
            Búsqueda global
          </p>
          <h1 className="mt-2 text-4xl font-black text-gray-900">
            Busca Pokémon, habilidades, movimientos, MT, objetos o guías
          </h1>
          <p className="mt-2 text-gray-600">
            Filtra por nombre, número, tipo o generación y salta directamente al
            Pokémon, habilidad, movimiento, máquina, objeto o juego que
            necesites.
          </p>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/habilidades"
            className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md"
          >
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-purple-100 text-purple-700">
              <Sparkles className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-black text-gray-900">
                Habilidades
              </span>
              <span className="block text-xs text-gray-500">
                Qué hace cada habilidad y qué Pokémon la tienen
              </span>
            </span>
          </Link>
          <Link
            href="/movimientos"
            className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
          >
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-100 text-orange-700">
              <Zap className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-black text-gray-900">
                Movimientos
              </span>
              <span className="block text-xs text-gray-500">
                Qué hace cada ataque y quién lo aprende
              </span>
            </span>
          </Link>
          <Link
            href="/mt"
            className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
          >
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-red-100 text-red-700">
              <Disc3 className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-black text-gray-900">
                MT, MO y DT
              </span>
              <span className="block text-xs text-gray-500">
                Qué enseña cada máquina y Pokémon compatibles por juego
              </span>
            </span>
          </Link>
          <Link
            href="/objetos"
            className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md"
          >
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Package className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-black text-gray-900">
                Objetos
              </span>
              <span className="block text-xs text-gray-500">
                Efectos, precios y disponibilidad por juego
              </span>
            </span>
          </Link>
        </div>

        <div className="mb-6 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label htmlFor="search-query" className="sr-only">
              Buscar
            </label>
            <input
              id="search-query"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Pikachu, Intimidación, Terremoto, MT01, Master Ball..."
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
            />
          </div>
          <div>
            <label htmlFor="search-type" className="sr-only">
              Tipo
            </label>
            <select
              id="search-type"
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
            >
              <option value="">Todos los tipos</option>
              {Object.entries(TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="search-generation" className="sr-only">
              Generación
            </label>
            <select
              id="search-generation"
              value={generation}
              onChange={(event) => setGeneration(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
            >
              <option value="">Todas las generaciones</option>
              {Array.from({ length: 9 }, (_, index) => index + 1).map((value) => (
                <option key={value} value={value}>
                  Generación {value}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="search-legendary" className="sr-only">
              Categoría especial
            </label>
            <select
              id="search-legendary"
              value={legendary}
              onChange={(event) =>
                setLegendary(event.target.value as LegendaryCategory | '')
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
            >
              {LEGENDARY_FILTERS.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.value === '' ? 'Todas las categorías' : filter.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold text-gray-600">Guías:</span>
          {[
            { value: 'all', label: 'Todas' },
            { value: 'main', label: 'Principales' },
            { value: 'spin-off', label: 'Spin-offs' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setCategory(option.value)}
              className={`rounded-full px-3 py-1.5 text-sm font-bold transition ${
                category === option.value
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-gray-700 shadow-sm hover:bg-gray-50'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {typeLoading && (
          <p className="mb-3 text-sm font-semibold text-gray-500">
            Cargando filtro de tipo...
          </p>
        )}

        {query.trim() && filteredPokemon[0] && (
          <Link
            href={`/pokedex/${filteredPokemon[0].id}#donde-encontrarlo`}
            className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-red-100 bg-white p-4 shadow-md transition hover:border-red-200 hover:shadow-lg"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                shiny
                  ? filteredPokemon[0].shinyArtworkUrl
                  : filteredPokemon[0].artworkUrl
              }
              alt={formatPokemonName(filteredPokemon[0].name)}
              className="h-24 w-24 object-contain"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-red-600">
                Mejor coincidencia
              </p>
              <h2 className="text-2xl font-black text-gray-900">
                {formatPokemonName(filteredPokemon[0].name)}
              </h2>
              <p className="text-sm font-semibold text-gray-500">
                {formatDexNumber(filteredPokemon[0].id)} · Gen{' '}
                {getGenerationFromId(filteredPokemon[0].id)}
                {getLegendaryLabel(filteredPokemon[0].legendaryCategory)
                  ? ` · ${getLegendaryLabel(
                      filteredPokemon[0].legendaryCategory
                    )}`
                  : ''}
              </p>
              <p className="mt-1 text-xs font-bold text-red-600">
                Ver ficha y dónde encontrarlo →
              </p>
            </div>
          </Link>
        )}

        {trimmedQuery && (showReferenceLoading || hasReferenceResults) && (
          <section className="mb-10 space-y-6">
            <h2 className="text-2xl font-black text-gray-900">
              Habilidades, movimientos, MT y objetos
            </h2>
            {showReferenceLoading && !hasReferenceResults && (
              <p className="rounded-xl bg-white p-4 text-sm font-semibold text-gray-500 shadow-sm">
                Buscando en habilidades, movimientos, MT y objetos...
              </p>
            )}

            {reference.abilities.length > 0 && (
              <div>
                <div className="mb-3 flex items-end justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xl font-black text-gray-900">
                    <Sparkles className="h-5 w-5 text-purple-600" />
                    Habilidades ({reference.abilities.length})
                  </h3>
                  <Link
                    href={`/habilidades?q=${encodeURIComponent(trimmedQuery)}`}
                    className="text-sm font-bold text-red-600 hover:text-red-700"
                  >
                    Ver todas
                  </Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {reference.abilities.map((ability) => (
                    <Link
                      key={ability.slug}
                      href={`/habilidades/${ability.slug}`}
                      className="rounded-xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-black text-gray-900">
                          {ability.name}
                        </h4>
                        <span className="flex-none rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700">
                          Gen {ability.generation}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-gray-600">
                        {ability.effect}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-red-600">
                        Ver habilidad <ArrowRight className="h-3 w-3" />
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {reference.moves.length > 0 && (
              <div>
                <div className="mb-3 flex items-end justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xl font-black text-gray-900">
                    <Zap className="h-5 w-5 text-orange-600" />
                    Movimientos ({reference.moves.length})
                  </h3>
                  <Link
                    href={`/movimientos?q=${encodeURIComponent(trimmedQuery)}`}
                    className="text-sm font-bold text-red-600 hover:text-red-700"
                  >
                    Ver todos
                  </Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {reference.moves.map((move) => (
                    <Link
                      key={move.slug}
                      href={`/movimientos/${move.slug}`}
                      className="rounded-xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-black text-gray-900">
                          {move.name}
                        </h4>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white ${
                            TYPE_COLORS[move.type] ?? 'bg-gray-400'
                          }`}
                        >
                          {getTypeLabel(move.type)}
                        </span>
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600">
                          {DAMAGE_CLASS_LABELS[move.damageClass] ??
                            move.damageClass}
                        </span>
                        <span className="ml-auto text-[10px] font-semibold text-gray-400">
                          Gen {move.generation}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-semibold text-gray-500">
                        Potencia {move.power ?? '—'} · Precisión{' '}
                        {move.accuracy ?? '—'} · PP {move.pp ?? '—'}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600">
                        {move.effect}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-red-600">
                        Ver movimiento y aprendices{' '}
                        <ArrowRight className="h-3 w-3" />
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {reference.machines.length > 0 && (
              <div>
                <div className="mb-3 flex items-end justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xl font-black text-gray-900">
                    <Disc3 className="h-5 w-5 text-red-600" />
                    MT, MO y DT ({reference.machines.length})
                  </h3>
                  <Link
                    href="/mt"
                    className="text-sm font-bold text-red-600 hover:text-red-700"
                  >
                    Elegir juego
                  </Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {reference.machines.map((machine) => (
                    <Link
                      key={`${machine.gameSlug}-${machine.machineSlug}`}
                      href={`/mt/${machine.gameSlug}#machine-${machine.machineSlug}`}
                      className="rounded-xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-black text-white">
                          {machine.code}
                        </span>
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600">
                          {KIND_LABELS[machine.kind]} · {machine.gameTitle}
                        </span>
                      </div>
                      <h4 className="mt-2 flex flex-wrap items-center gap-2 font-black text-gray-900">
                        {machine.moveName}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white ${
                            TYPE_COLORS[machine.moveType] ?? 'bg-gray-400'
                          }`}
                        >
                          {getTypeLabel(machine.moveType)}
                        </span>
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600">
                        {machine.moveDescription}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-red-600">
                        Ver movimiento y compatibles{' '}
                        <ArrowRight className="h-3 w-3" />
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {reference.items.length > 0 && (
              <div>
                <div className="mb-3 flex items-end justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xl font-black text-gray-900">
                    <Package className="h-5 w-5 text-amber-600" />
                    Objetos ({reference.items.length})
                  </h3>
                  <Link
                    href={`/objetos?q=${encodeURIComponent(trimmedQuery)}`}
                    className="text-sm font-bold text-red-600 hover:text-red-700"
                  >
                    Ver todos
                  </Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {reference.items.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/objetos/${item.slug}`}
                      className="rounded-xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-black text-gray-900">{item.name}</h4>
                        <span className="flex-none rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          {item.categoryLabel}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-gray-600">
                        {item.effect}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-red-600">
                        Ver objeto <ArrowRight className="h-3 w-3" />
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        <section className="mb-10">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="text-2xl font-black text-gray-900">
              Guías ({filteredGames.length})
            </h2>
            <Link href="/guias" className="text-sm font-bold text-red-600 hover:text-red-700">
              Ver todas
            </Link>
          </div>
          {filteredGames.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredGames.map((game) => (
                <Link
                  key={game.slug}
                  href={`/guias/${game.slug}`}
                  className="rounded-xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-gray-900">{game.title}</h3>
                      <p className="mt-0.5 text-xs text-gray-500">
                        Gen {game.generation} · {game.region} · {game.releaseYear}
                      </p>
                    </div>
                    {game.category === 'spin-off' && (
                      <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700">
                        Spin-off
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs font-semibold text-gray-500">
                    {game.pokedexMode === 'none'
                      ? 'Sin Pokédex tradicional'
                      : getVersionGroupInfo(game.slug)?.pokedexLabel ??
                        game.dexScope}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-white p-6 text-sm text-gray-600 shadow-sm">
              No hay guías que coincidan con la búsqueda.
            </p>
          )}
        </section>

        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-black text-gray-900">
              Pokémon ({filteredPokemon.length}
              {filteredPokemon.length === 60 ? '+' : ''})
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShiny((value) => !value)}
                aria-pressed={shiny}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                  shiny
                    ? 'bg-gradient-to-r from-yellow-300 to-amber-400 text-amber-950 shadow-md'
                    : 'bg-white text-gray-700 shadow-sm hover:bg-gray-50'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                {shiny ? 'Modo shiny activo' : 'Ver shinies'}
              </button>
              <Link
                href="/pokedex"
                className="text-sm font-bold text-red-600 hover:text-red-700"
              >
                Pokédex completa
              </Link>
            </div>
          </div>

          {filteredPokemon.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {filteredPokemon.map((entry) => {
                const legendaryLabel = getLegendaryLabel(entry.legendaryCategory);
                return (
                  <Link
                    key={entry.id}
                    href={`/pokedex/${entry.id}`}
                    className="rounded-xl bg-white p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shiny ? entry.shinyArtworkUrl : entry.artworkUrl}
                      alt={`${formatPokemonName(entry.name)}${shiny ? ' shiny' : ''}`}
                      loading="lazy"
                      onError={(event) => {
                        const image = event.currentTarget;
                        image.onerror = null;
                        image.src = entry.artworkUrl;
                      }}
                      className="mx-auto h-20 w-20 object-contain"
                    />
                    <p className="mt-1 text-[11px] font-semibold text-gray-500">
                      {formatDexNumber(entry.id)}
                    </p>
                    <h3 className="truncate text-xs font-bold text-gray-900">
                      {formatPokemonName(entry.name)}
                    </h3>
                    <p className="text-[10px] text-gray-400">
                      Gen {getGenerationFromId(entry.id)}
                    </p>
                    {legendaryLabel && (
                      <span
                        className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold text-white ${
                          entry.legendaryCategory === 'mythical'
                            ? 'bg-fuchsia-600'
                            : entry.legendaryCategory === 'ultra-beast'
                              ? 'bg-cyan-600'
                              : 'bg-amber-500'
                        }`}
                      >
                        {legendaryLabel}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl bg-white p-6 text-sm text-gray-600 shadow-sm">
              No hay Pokémon que coincidan con los filtros.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
