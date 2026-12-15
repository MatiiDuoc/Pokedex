'use client';

import Link from 'next/link';
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  GitCompare,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import Pagination from './Pagination';
import {
  EMPTY_ADVANCED_FILTERS,
  countActiveAdvancedFilters,
  hasActiveAdvancedFilters,
  matchesAdvancedFilters,
  type AdvancedPokemonFilters,
} from '@/lib/advanced-filters';
import {
  SPECIES_CATEGORY_OPTIONS,
  type SpeciesCategory,
} from '@/lib/pokemon-categories';
import {
  LEGENDARY_FILTERS,
  TYPE_LABELS,
  formatDexNumber,
  formatPokemonName,
  getGenerationFromId,
  getLegendaryLabel,
  getStatLabel,
  type LegendaryCategory,
} from '@/lib/pokemon';
import { isPokemonType } from '@/lib/type-chart';
import { usePokemonFilters } from '@/lib/usePokemonFilters';
import type { PokemonIndexEntry } from '@/types/pokemon';

const STAT_OPTIONS = [
  'hp',
  'attack',
  'defense',
  'special-attack',
  'special-defense',
  'speed',
] as const;

const MIN_STAT_OPTIONS = [50, 75, 100, 120, 150, 180];
const MIN_TOTAL_OPTIONS = [300, 400, 500, 600, 680];
const EXPLORER_SPECIES_OPTIONS = SPECIES_CATEGORY_OPTIONS.filter(
  (option) =>
    option.value !== 'legendary' &&
    option.value !== 'mythical' &&
    option.value !== 'ultra-beast'
);

const FIELD_CLASS =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400';

interface AbilityOption {
  slug: string;
  label: string;
  generation: number;
}

interface PokedexExplorerProps {
  pokemon: PokemonIndexEntry[];
  abilityOptions: AbilityOption[];
}

const ITEMS_PER_PAGE = 60;

export default function PokedexExplorer({
  pokemon,
  abilityOptions,
}: PokedexExplorerProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [generation, setGeneration] = useState('');
  const [type, setType] = useState('');
  const [legendary, setLegendary] = useState<LegendaryCategory | ''>('');
  const [ability, setAbility] = useState('');
  const [stat, setStat] = useState('');
  const [minStat, setMinStat] = useState('100');
  const [weakTo, setWeakTo] = useState('');
  const [resists, setResists] = useState('');
  const [strongAgainst, setStrongAgainst] = useState('');
  const [species, setSpecies] = useState<SpeciesCategory>('all');
  const [minTotal, setMinTotal] = useState('0');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [shiny, setShiny] = useState(false);
  const [page, setPage] = useState(1);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [filtersReady, setFiltersReady] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const restoredFilters = useRef(false);

  const normalizedQuery = query.trim().toLowerCase();

  const suggestions = useMemo(() => {
    if (normalizedQuery.length === 0) return [];

    return pokemon
      .filter(
        (entry) =>
          entry.name.toLowerCase().includes(normalizedQuery) ||
          entry.id.toString().includes(normalizedQuery) ||
          formatPokemonName(entry.name)
            .toLowerCase()
            .includes(normalizedQuery)
      )
      .sort((a, b) => {
        const aNames = `${a.name} ${formatPokemonName(a.name)}`.toLowerCase();
        const bNames = `${b.name} ${formatPokemonName(b.name)}`.toLowerCase();
        const aStarts = aNames.startsWith(normalizedQuery) ? 0 : 1;
        const bStarts = bNames.startsWith(normalizedQuery) ? 0 : 1;

        return aStarts - bStarts || a.id - b.id;
      })
      .slice(0, 7);
  }, [pokemon, normalizedQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (restoredFilters.current) return;
    restoredFilters.current = true;

    const params = new URLSearchParams(window.location.search);
    const nextQuery = params.get('q') ?? '';
    const nextGeneration = params.get('gen') ?? '';
    const nextType = params.get('type') ?? '';
    const nextLegendary = params.get('legendary') ?? '';
    const nextAbility = params.get('ability') ?? '';
    const nextStat = params.get('stat') ?? '';
    const nextMinStat = params.get('min') ?? '100';
    const nextWeak = params.get('weak') ?? '';
    const nextResist = params.get('resist') ?? '';
    const nextStrong = params.get('strong') ?? '';
    const nextSpecies = params.get('species') ?? 'all';
    const nextTotal = params.get('total') ?? '0';
    const nextPage = Number.parseInt(params.get('page') ?? '1', 10);
    const nextShiny = params.get('shiny') === '1';
    const nextAdvanced = params.get('adv') === '1';

    window.setTimeout(() => {
      setQuery(nextQuery);
      setGeneration(/^[1-9]$/.test(nextGeneration) ? nextGeneration : '');
      setType(
        Object.prototype.hasOwnProperty.call(TYPE_LABELS, nextType)
          ? nextType
          : ''
      );
      setLegendary(
        LEGENDARY_FILTERS.some((filter) => filter.value === nextLegendary)
          ? (nextLegendary as LegendaryCategory | '')
          : ''
      );
      setAbility(
        abilityOptions.some((option) => option.slug === nextAbility)
          ? nextAbility
          : ''
      );
      setStat(
        STAT_OPTIONS.includes(nextStat as (typeof STAT_OPTIONS)[number])
          ? nextStat
          : ''
      );
      setMinStat(
        MIN_STAT_OPTIONS.includes(Number(nextMinStat))
          ? nextMinStat
          : '100'
      );
      setWeakTo(isPokemonType(nextWeak) ? nextWeak : '');
      setResists(isPokemonType(nextResist) ? nextResist : '');
      setStrongAgainst(isPokemonType(nextStrong) ? nextStrong : '');
      setSpecies(
        EXPLORER_SPECIES_OPTIONS.some(
          (option) => option.value === nextSpecies
        )
          ? (nextSpecies as SpeciesCategory)
          : 'all'
      );
      setMinTotal(
        MIN_TOTAL_OPTIONS.includes(Number(nextTotal)) || nextTotal === '0'
          ? nextTotal
          : '0'
      );
      setPage(Number.isInteger(nextPage) && nextPage > 0 ? nextPage : 1);
      setShiny(nextShiny);
      setShowAdvanced(
        nextAdvanced ||
          Boolean(nextAbility) ||
          Boolean(nextStat) ||
          Boolean(nextWeak) ||
          Boolean(nextResist) ||
          Boolean(nextStrong) ||
          (nextSpecies !== '' && nextSpecies !== 'all') ||
          (nextTotal !== '' && nextTotal !== '0')
      );
      setFiltersReady(true);
    }, 0);
  }, [abilityOptions]);

  const deferredQuery = useDeferredValue(normalizedQuery);
  const advancedFilters = useMemo<AdvancedPokemonFilters>(
    () => ({
      type,
      weakTo,
      resists,
      strongAgainst,
      species,
      stat,
      minStat: Number(minStat),
      minTotal: Number(minTotal),
    }),
    [type, weakTo, resists, strongAgainst, species, stat, minStat, minTotal]
  );
  const advancedFiltersEnabled = hasActiveAdvancedFilters(advancedFilters);
  const activeFilterCount =
    countActiveAdvancedFilters(advancedFilters) + (ability !== '' ? 1 : 0);
  const filtersEnabled =
    advancedFiltersEnabled || ability !== '';
  const { data: filterData, loading: filtersLoading } =
    usePokemonFilters(filtersEnabled);

  const filterMap = useMemo(
    () => new Map((filterData ?? []).map((entry) => [entry.id, entry])),
    [filterData]
  );

  const filtered = useMemo(() => {
    const dataReady = !filtersEnabled || filterData !== null;

    return pokemon.filter((entry) => {
      const displayNameLower = formatPokemonName(entry.name).toLowerCase();
      const matchesQuery =
        deferredQuery === '' ||
        entry.name.toLowerCase().includes(deferredQuery) ||
        displayNameLower.includes(deferredQuery) ||
        entry.id.toString().includes(deferredQuery);
      const matchesGeneration =
        generation === '' || getGenerationFromId(entry.id) === Number(generation);
      const entryFilters = filterMap.get(entry.id);
      const matchesAbility =
        !dataReady ||
        ability === '' ||
        (entryFilters?.abilities.includes(ability) ?? false);
      const matchesLegendary =
        legendary === '' || entry.legendaryCategory === legendary;

      return (
        matchesQuery &&
        matchesGeneration &&
        matchesAbility &&
        matchesLegendary &&
        matchesAdvancedFilters(
          entry,
          entryFilters,
          advancedFilters,
          dataReady
        )
      );
    });
  }, [
    pokemon,
    deferredQuery,
    generation,
    ability,
    filterData,
    filterMap,
    filtersEnabled,
    legendary,
    advancedFilters,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  useEffect(() => {
    if (!filtersReady) return;

    const params = new URLSearchParams();
    if (normalizedQuery) params.set('q', normalizedQuery);
    if (generation) params.set('gen', generation);
    if (type) params.set('type', type);
    if (legendary) params.set('legendary', legendary);
    if (ability) params.set('ability', ability);
    if (stat) params.set('stat', stat);
    if (stat && minStat !== '100') params.set('min', minStat);
    if (weakTo) params.set('weak', weakTo);
    if (resists) params.set('resist', resists);
    if (strongAgainst) params.set('strong', strongAgainst);
    if (species !== 'all') params.set('species', species);
    if (minTotal !== '0') params.set('total', minTotal);
    if (showAdvanced) params.set('adv', '1');
    if (shiny) params.set('shiny', '1');
    if (safePage > 1) params.set('page', String(safePage));

    const url = new URL(window.location.href);
    url.search = params.toString();
    window.history.replaceState(
      null,
      '',
      `${url.pathname}${url.search}${url.hash}`
    );
  }, [
    filtersReady,
    normalizedQuery,
    generation,
    type,
    legendary,
    ability,
    stat,
    minStat,
    weakTo,
    resists,
    strongAgainst,
    species,
    minTotal,
    showAdvanced,
    shiny,
    safePage,
  ]);

  const legendaryPokemon = useMemo(
    () => pokemon.filter((entry) => entry.legendaryCategory !== 'none'),
    [pokemon]
  );

  const resetPage = () => setPage(1);

  const resetAdvancedFilters = () => {
    const empty = EMPTY_ADVANCED_FILTERS;
    setType(empty.type);
    setAbility('');
    setStat(empty.stat);
    setMinStat(empty.minStat.toString());
    setWeakTo(empty.weakTo);
    setResists(empty.resists);
    setStrongAgainst(empty.strongAgainst);
    setSpecies(empty.species);
    setMinTotal(empty.minTotal.toString());
    resetPage();
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!searchOpen || suggestions.length === 0) {
      if (event.key === 'Escape') setSearchOpen(false);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveSuggestion((current) =>
        current >= suggestions.length - 1 ? 0 : current + 1
      );
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveSuggestion((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1
      );
      return;
    }

    if (event.key === 'Escape') {
      setSearchOpen(false);
      setActiveSuggestion(-1);
      return;
    }

    if (event.key === 'Enter') {
      if (activeSuggestion < 0) {
        setSearchOpen(false);
        return;
      }

      const target = suggestions[activeSuggestion];
      if (target) {
        event.preventDefault();
        setSearchOpen(false);
        router.push(`/pokedex/${target.id}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-red-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-black text-gray-900">Pokédex completa</h1>
          <p className="mt-2 text-gray-600">
            Las {pokemon.length} especies del Pokédex Nacional, incluyendo
            legendarios, míticos, ultraentes y sus versiones shiny.
          </p>
        </div>

        <section className="mb-6 rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-gray-900">
                Legendarios, míticos y ultraentes
              </h2>
              <p className="text-sm text-gray-600">
                {legendaryPokemon.length} especies especiales incluidas en el
                Pokédex Nacional. Pulsa una para buscarla.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLegendary('legendary');
                resetPage();
              }}
              className="rounded-lg bg-amber-100 px-3 py-2 text-sm font-bold text-amber-900 transition hover:bg-amber-200"
            >
              Ver solo legendarios
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {legendaryPokemon.map((entry) => {
              const label = getLegendaryLabel(entry.legendaryCategory);
              return (
                <Link
                  key={entry.id}
                  href={`/pokedex/${entry.id}`}
                  className="w-24 flex-none rounded-xl border border-gray-100 bg-gray-50 p-2 text-center transition hover:border-amber-200 hover:bg-amber-50"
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
                    className="mx-auto h-16 w-16 object-contain"
                  />
                  <span className="mt-1 block truncate text-[11px] font-bold text-gray-900">
                    {formatPokemonName(entry.name)}
                  </span>
                  <span
                    className={`mt-0.5 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold text-white ${
                      entry.legendaryCategory === 'mythical'
                        ? 'bg-fuchsia-600'
                        : entry.legendaryCategory === 'ultra-beast'
                          ? 'bg-cyan-600'
                          : 'bg-amber-500'
                    }`}
                  >
                    {label}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div ref={searchRef} className="relative">
            <label htmlFor="national-search" className="sr-only">
              Buscar Pokémon
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="national-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
                setActiveSuggestion(-1);
                resetPage();
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={handleSearchKeyDown}
              role="combobox"
              aria-expanded={searchOpen && normalizedQuery.length > 0}
              aria-controls="pokedex-search-suggestions"
              aria-autocomplete="list"
              aria-activedescendant={
                activeSuggestion >= 0
                  ? `pokedex-suggestion-${activeSuggestion}`
                  : undefined
              }
              placeholder="Buscar por nombre o número..."
              className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-9 pr-4 text-gray-900 placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
            />

            {searchOpen && normalizedQuery.length > 0 && (
              <div className="absolute left-0 top-full z-40 mt-2 w-[min(28rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
                {suggestions.length === 0 ? (
                  <div className="p-4">
                    <p className="text-sm font-bold text-gray-900">
                      Sin coincidencias
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Prueba con otro nombre o número de Pokédex.
                    </p>
                  </div>
                ) : (
                  <>
                    <div
                      id="pokedex-search-suggestions"
                      role="listbox"
                      aria-label="Sugerencias de Pokémon"
                      className="max-h-[min(60vh,30rem)] overflow-y-auto"
                    >
                      {suggestions.map((entry, index) => {
                        const legendaryLabel = getLegendaryLabel(
                          entry.legendaryCategory
                        );
                        const isActive = activeSuggestion === index;
                        const isPreview = index === 0;

                        return (
                          <Link
                            key={entry.id}
                            id={`pokedex-suggestion-${index}`}
                            role="option"
                            aria-selected={isActive}
                            href={`/pokedex/${entry.id}`}
                            onClick={() => setSearchOpen(false)}
                            onMouseEnter={() => setActiveSuggestion(index)}
                            className={`flex items-center gap-3 border-b border-gray-100 px-3 py-2.5 transition last:border-b-0 ${
                              isActive ? 'bg-red-50' : 'hover:bg-gray-50'
                            } ${isPreview ? 'bg-gray-50' : ''}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                shiny
                                  ? entry.shinyArtworkUrl
                                  : entry.artworkUrl
                              }
                              alt={formatPokemonName(entry.name)}
                              loading={isPreview ? 'eager' : 'lazy'}
                              fetchPriority={isPreview ? 'high' : 'auto'}
                              onError={(event) => {
                                const image = event.currentTarget;
                                image.onerror = null;
                                image.src = entry.artworkUrl;
                              }}
                              className={`${
                                isPreview ? 'h-16 w-16' : 'h-10 w-10'
                              } flex-none object-contain`}
                            />
                            <span className="min-w-0 flex-1">
                              {isPreview && (
                                <span className="block text-[9px] font-black uppercase tracking-widest text-red-600">
                                  Mejor coincidencia
                                </span>
                              )}
                              <span
                                className={`block truncate font-black text-gray-900 ${
                                  isPreview ? 'text-base' : 'text-sm'
                                }`}
                              >
                                {formatPokemonName(entry.name)}
                              </span>
                              <span className="block text-[10px] font-semibold text-gray-500">
                                {formatDexNumber(entry.id)} · Gen{' '}
                                {getGenerationFromId(entry.id)}
                                {legendaryLabel
                                  ? ` · ${legendaryLabel}`
                                  : ''}
                              </span>
                            </span>
                            <span className="flex-none text-xs font-bold text-red-600">
                              Ver ficha →
                            </span>
                          </Link>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="w-full bg-gray-50 px-3 py-2 text-left text-xs font-bold text-gray-600 transition hover:bg-gray-100"
                    >
                      Ver resultados de la lista
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          <div>
            <label htmlFor="national-generation" className="sr-only">
              Filtrar por generación
            </label>
            <select
              id="national-generation"
              value={generation}
              onChange={(event) => {
                setGeneration(event.target.value);
                resetPage();
              }}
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
            <label htmlFor="national-type" className="sr-only">
              Filtrar por tipo
            </label>
            <select
              id="national-type"
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                resetPage();
              }}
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
            <label htmlFor="national-legendary" className="sr-only">
              Filtrar por categoría especial
            </label>
            <select
              id="national-legendary"
              value={legendary}
              onChange={(event) => {
                setLegendary(event.target.value as LegendaryCategory | '');
                resetPage();
              }}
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

        {showAdvanced && (
          <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="advanced-strong"
                  className="mb-1 block text-xs font-bold text-gray-600"
                >
                  Fuerte contra
                </label>
                <select
                  id="advanced-strong"
                  value={strongAgainst}
                  onChange={(event) => {
                    setStrongAgainst(event.target.value);
                    resetPage();
                  }}
                  className={FIELD_CLASS}
                >
                  <option value="">Cualquier tipo</option>
                  {Object.entries(TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="advanced-weak"
                  className="mb-1 block text-xs font-bold text-gray-600"
                >
                  Débil contra
                </label>
                <select
                  id="advanced-weak"
                  value={weakTo}
                  onChange={(event) => {
                    setWeakTo(event.target.value);
                    resetPage();
                  }}
                  className={FIELD_CLASS}
                >
                  <option value="">Cualquier tipo</option>
                  {Object.entries(TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="advanced-resists"
                  className="mb-1 block text-xs font-bold text-gray-600"
                >
                  Resiste a
                </label>
                <select
                  id="advanced-resists"
                  value={resists}
                  onChange={(event) => {
                    setResists(event.target.value);
                    resetPage();
                  }}
                  className={FIELD_CLASS}
                >
                  <option value="">Cualquier tipo</option>
                  {Object.entries(TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="advanced-species"
                  className="mb-1 block text-xs font-bold text-gray-600"
                >
                  Especie
                </label>
                <select
                  id="advanced-species"
                  value={species}
                  onChange={(event) => {
                    setSpecies(event.target.value as SpeciesCategory);
                    resetPage();
                  }}
                  className={FIELD_CLASS}
                >
                  {EXPLORER_SPECIES_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="advanced-ability"
                  className="mb-1 block text-xs font-bold text-gray-600"
                >
                  Habilidad
                </label>
                <select
                  id="advanced-ability"
                  value={ability}
                  onChange={(event) => {
                    setAbility(event.target.value);
                    resetPage();
                  }}
                  className={FIELD_CLASS}
                >
                  <option value="">Cualquier habilidad</option>
                  {abilityOptions.map((option) => (
                    <option key={option.slug} value={option.slug}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <Link
                  href={ability ? `/habilidades/${ability}` : '/habilidades'}
                  className="mt-1 inline-block text-[11px] font-bold text-red-600 hover:text-red-700"
                >
                  {ability
                    ? 'Ver qué hace esta habilidad →'
                    : 'Ver todas las habilidades →'}
                </Link>
              </div>

              <div>
                <label
                  htmlFor="advanced-stat"
                  className="mb-1 block text-xs font-bold text-gray-600"
                >
                  Estadística
                </label>
                <select
                  id="advanced-stat"
                  value={stat}
                  onChange={(event) => {
                    setStat(event.target.value);
                    resetPage();
                  }}
                  className={FIELD_CLASS}
                >
                  <option value="">Sin filtro de estadística</option>
                  {STAT_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {getStatLabel(value)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="advanced-min-stat"
                  className="mb-1 block text-xs font-bold text-gray-600"
                >
                  Mínimo de la estadística
                </label>
                <select
                  id="advanced-min-stat"
                  value={minStat}
                  onChange={(event) => {
                    setMinStat(event.target.value);
                    resetPage();
                  }}
                  disabled={stat === ''}
                  className={FIELD_CLASS}
                >
                  {MIN_STAT_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {value} o más
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="advanced-total"
                  className="mb-1 block text-xs font-bold text-gray-600"
                >
                  Total de estadísticas
                </label>
                <select
                  id="advanced-total"
                  value={minTotal}
                  onChange={(event) => {
                    setMinTotal(event.target.value);
                    resetPage();
                  }}
                  className={FIELD_CLASS}
                >
                  <option value="0">Sin mínimo</option>
                  {MIN_TOTAL_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {value} o más
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Fuerte contra = sus tipos hacen daño extra. Débil contra = recibe
              daño extra. Resiste a = recibe menos daño. Los datos de tipos,
              estadísticas y habilidades se cargan una sola vez desde el índice
              local de PokeAPI.
            </p>
          </div>
        )}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdvanced((value) => !value)}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtros avanzados
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-black text-indigo-700">
                  {activeFilterCount}
                </span>
              )}
            </button>
            {(hasActiveAdvancedFilters(advancedFilters) || ability !== '') && (
              <button
                type="button"
                onClick={resetAdvancedFilters}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50"
              >
                <X className="h-3.5 w-3.5" /> Limpiar avanzados
              </button>
            )}
          </div>
          <div className="text-sm text-gray-600" aria-live="polite">
            {filtersLoading
              ? 'Cargando filtros...'
              : `${filtered.length} Pokémon encontrados`}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/habilidades"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              <Sparkles className="h-4 w-4" /> Habilidades
            </Link>
            <Link
              href="/comparar"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              <GitCompare className="h-4 w-4" /> Comparar
            </Link>
            <Link
              href="/pokedex/3d"
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Box className="h-4 w-4" /> Galería 3D
            </Link>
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
          </div>
        </div>

        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {visible.map((entry) => {
            const legendaryLabel = getLegendaryLabel(entry.legendaryCategory);
            return (
              <Link
                key={entry.id}
                href={`/pokedex/${entry.id}`}
                className="animate-fade-up rounded-xl bg-white p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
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
                  className="mx-auto h-24 w-24 object-contain"
                />
                <p className="mt-1 text-xs font-semibold text-gray-500">
                  {formatDexNumber(entry.id)}
                </p>
                <h2 className="text-sm font-bold text-gray-900">
                  {formatPokemonName(entry.name)}
                </h2>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                    Gen {getGenerationFromId(entry.id)}
                  </span>
                  {legendaryLabel && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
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
                  {shiny && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      ✨ Shiny
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </section>

        {visible.length === 0 && (
          <div className="flex h-64 items-center justify-center rounded-2xl bg-white shadow-lg">
            <p className="text-lg font-semibold text-gray-700">
              No se encontraron Pokémon con ese filtro.
            </p>
          </div>
        )}

        {visible.length > 0 && (
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            itemsPerPage={ITEMS_PER_PAGE}
            totalItems={filtered.length}
          />
        )}
      </div>
    </div>
  );
}
