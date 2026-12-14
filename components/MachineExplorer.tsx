'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import {
  DAMAGE_CLASS_LABELS,
  MACHINE_KIND_LABELS,
  machineFieldsMatchQuery,
  matchesMachineQuery,
  normalizeSearchText,
} from '@/lib/reference';
import {
  getPokemonDisplayName,
  getPokemonSearchText,
  getPokemonSpriteUrl,
  getPokemonArtworkUrl,
} from '@/lib/pokemon-names';
import {
  TYPE_COLORS,
  formatDexNumber,
  getTypeLabel,
} from '@/lib/pokemon';
import { POKEMON_TYPES } from '@/lib/type-chart';
import type {
  MachineEntry,
  MachineKind,
  ReferenceGame,
} from '@/types/reference';

export interface MachineGameOption {
  slug: string;
  label: string;
  generation: number;
  machineCount: number;
}

interface MachineExplorerProps {
  game: ReferenceGame;
  games: MachineGameOption[];
  machines: MachineEntry[];
}

const KIND_BADGE_COLORS: Record<MachineKind, string> = {
  tm: 'bg-red-600',
  hm: 'bg-blue-600',
  tr: 'bg-violet-600',
};

function CompatiblePokemonGrid({ ids }: { ids: number[] }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? ids : ids.slice(0, 36);

  if (ids.length === 0) {
    return (
      <p className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-600">
        No hay Pokémon compatibles registrados para esta máquina.
      </p>
    );
  }

  return (
    <div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((id) => (
          <li key={id}>
            <Link
              href={`/pokedex/${id}`}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 transition hover:border-red-200 hover:bg-red-50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getPokemonSpriteUrl(id)}
                alt=""
                loading="lazy"
                className="h-10 w-10 flex-none object-contain"
                onError={(event) => {
                  const image = event.currentTarget;
                  image.onerror = null;
                  image.src = getPokemonArtworkUrl(id);
                }}
              />
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-gray-900">
                  {getPokemonDisplayName(id)}
                </span>
                <span className="block text-[10px] text-gray-500">
                  {formatDexNumber(id)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {ids.length > 36 && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="mt-3 rounded-xl bg-white px-4 py-2 text-xs font-bold text-red-600 shadow-sm transition hover:bg-red-50"
        >
          {showAll
            ? 'Mostrar menos'
            : `Ver los ${ids.length} Pokémon compatibles`}
        </button>
      )}
    </div>
  );
}

export default function MachineExplorer({
  game,
  games,
  machines,
}: MachineExplorerProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | MachineKind>('all');
  const [type, setType] = useState('');
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalizeSearchText(deferredQuery);

  const availableKinds = useMemo(() => {
    const kinds = new Set<MachineKind>();
    for (const machine of machines) kinds.add(machine.kind);
    return (['tm', 'hm', 'tr'] as MachineKind[]).filter((item) =>
      kinds.has(item)
    );
  }, [machines]);

  const availableTypes = useMemo(() => {
    const types = new Set(machines.map((machine) => machine.move.type));
    return POKEMON_TYPES.filter((item) => types.has(item));
  }, [machines]);

  const filteredMachines = useMemo(() => {
    return machines.filter((machine) => {
      if (kind !== 'all' && machine.kind !== kind) return false;
      if (type && machine.move.type !== type) return false;
      return matchesMachineQuery(machine, normalizedQuery, getPokemonSearchText);
    });
  }, [machines, kind, type, normalizedQuery]);

  const exactFieldMatchCount = useMemo(() => {
    if (!normalizedQuery) return 0;
    return filteredMachines.filter((machine) =>
      machineFieldsMatchQuery(machine, normalizedQuery)
    ).length;
  }, [filteredMachines, normalizedQuery]);

  useEffect(() => {
    const applyHash = () => {
      const rawHash = decodeURIComponent(
        window.location.hash.replace(/^#/, '')
      );
      if (!rawHash) return;
      const slug = rawHash.startsWith('machine-')
        ? rawHash.slice('machine-'.length)
        : rawHash;
      if (!machines.some((machine) => machine.slug === slug)) return;
      setOpenSlug(slug);
      window.setTimeout(() => {
        document
          .getElementById(`machine-${slug}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    };

    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [machines]);

  const clearFilters = () => {
    setQuery('');
    setKind('all');
    setType('');
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="machine-game"
            className="flex-none text-sm font-bold text-gray-700"
          >
            Juego
          </label>
          <select
            id="machine-game"
            value={game.slug}
            onChange={(event) => router.push(`/mt/${event.target.value}`)}
            className="w-full min-w-0 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 sm:w-auto sm:max-w-md"
          >
            {games.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label} ·{' '}
                {option.machineCount > 0
                  ? `${option.machineCount} máquinas`
                  : 'sin datos'}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {game.isMainSeries && (
            <Link
              href={`/objetos?juego=${game.slug}`}
              className="rounded-xl bg-gray-100 px-4 py-2 font-bold text-gray-700 transition hover:bg-gray-200"
            >
              Objetos de este juego
            </Link>
          )}
          <Link
            href="/mt"
            className="rounded-xl bg-gray-100 px-4 py-2 font-bold text-gray-700 transition hover:bg-gray-200"
          >
            Todos los juegos
          </Link>
        </div>
      </div>

      {machines.length === 0 ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="text-xl font-black text-amber-900">
            Sin MT/MO registradas para {game.shortTitle}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-amber-900/90">
            {game.slug === 'legends-arceus'
              ? 'En Leyendas: Arceus las Máquinas Técnicas se fabrican con materiales y PokeAPI todavía no registra la lista de máquinas de este juego. Puedes consultar los movimientos de cada Pokémon en su ficha y los objetos disponibles en la sección de objetos.'
              : 'PokeAPI no tiene registradas máquinas técnicas para este juego. Puedes consultar los movimientos de cada Pokémon dentro de su guía y los objetos disponibles en la sección de objetos.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {game.isMainSeries && (
              <Link
                href={`/objetos?juego=${game.slug}`}
                className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-amber-700"
              >
                Ver objetos de {game.shortTitle}
              </Link>
            )}
            <Link
              href="/pokedex"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-amber-900 transition hover:bg-amber-100"
            >
              Ir a la Pokédex
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <label htmlFor="machine-search" className="sr-only">
                Buscar MT, MO, movimiento o Pokémon
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                id="machine-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Buscar por número, movimiento o Pokémon: MT01, Terremoto, Pikachu...`}
                className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
              />
            </div>
            <div>
              <label htmlFor="machine-type" className="sr-only">
                Tipo del movimiento
              </label>
              <select
                id="machine-type"
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 lg:w-48"
              >
                <option value="">Todos los tipos</option>
                {availableTypes.map((item) => (
                  <option key={item} value={item}>
                    {getTypeLabel(item)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setKind('all')}
                className={`rounded-full px-3 py-2 text-xs font-bold transition ${
                  kind === 'all'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Todas
              </button>
              {availableKinds.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setKind(item)}
                  className={`rounded-full px-3 py-2 text-xs font-bold transition ${
                    kind === item
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {MACHINE_KIND_LABELS[item]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-gray-500">
              {filteredMachines.length}{' '}
              {filteredMachines.length === 1 ? 'máquina' : 'máquinas'}
              {normalizedQuery
                ? ` para “${deferredQuery.trim()}”`
                : ` en ${game.shortTitle}`}
              {normalizedQuery && exactFieldMatchCount < filteredMachines.length
                ? ' (incluye compatibilidad con Pokémon)'
                : ''}
            </p>
            {(query || kind !== 'all' || type) && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-red-600 hover:text-red-700"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          {filteredMachines.length > 0 ? (
            <div className="mt-4 space-y-4">
              {filteredMachines.map((machine) => {
                const isOpen = openSlug === machine.slug;
                return (
                  <article
                    key={machine.slug}
                    id={`machine-${machine.slug}`}
                    className={`scroll-mt-28 rounded-2xl border bg-white shadow-sm transition ${
                      isOpen
                        ? 'border-red-200 shadow-md'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-black text-white ${KIND_BADGE_COLORS[machine.kind]}`}
                          >
                            {machine.code}
                          </span>
                          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold text-gray-600">
                            {MACHINE_KIND_LABELS[machine.kind]}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase text-white ${
                              TYPE_COLORS[machine.move.type] ?? 'bg-gray-400'
                            }`}
                          >
                            {getTypeLabel(machine.move.type)}
                          </span>
                          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold text-gray-600">
                            {DAMAGE_CLASS_LABELS[machine.move.damageClass] ??
                              machine.move.damageClass}
                          </span>
                        </div>
                        <h2 className="mt-2 text-2xl font-black text-gray-900">
                          {machine.move.name}
                        </h2>
                        {machine.move.nameEn !== machine.move.name && (
                          <p className="text-xs font-semibold text-gray-400">
                            {machine.move.nameEn}
                          </p>
                        )}
                        <p className="mt-1 text-sm leading-relaxed text-gray-600">
                          {machine.move.description ||
                            'Sin descripción disponible.'}
                          {machine.move.descriptionLanguage === 'en' && (
                            <span className="ml-1 text-[10px] font-semibold text-gray-400">
                              (en inglés)
                            </span>
                          )}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-gray-700">
                          <span className="rounded-lg bg-gray-50 px-2.5 py-1.5">
                            Potencia:{' '}
                            <strong className="text-gray-900">
                              {machine.move.power ?? '—'}
                            </strong>
                          </span>
                          <span className="rounded-lg bg-gray-50 px-2.5 py-1.5">
                            Precisión:{' '}
                            <strong className="text-gray-900">
                              {machine.move.accuracy ?? '—'}
                            </strong>
                          </span>
                          <span className="rounded-lg bg-gray-50 px-2.5 py-1.5">
                            PP:{' '}
                            <strong className="text-gray-900">
                              {machine.move.pp ?? '—'}
                            </strong>
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-none flex-col items-start gap-2 sm:items-end">
                        <span className="text-xs font-bold text-gray-500">
                          {machine.compatible.length}{' '}
                          {machine.compatible.length === 1
                            ? 'Pokémon compatible'
                            : 'Pokémon compatibles'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenSlug(isOpen ? null : machine.slug)
                          }
                          aria-expanded={isOpen}
                          aria-controls={`compat-${machine.slug}`}
                          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                            isOpen
                              ? 'bg-gray-900 text-white hover:bg-gray-800'
                              : 'bg-red-600 text-white hover:bg-red-700'
                          }`}
                        >
                          {isOpen ? 'Ocultar compatibles' : 'Ver compatibles'}
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div
                        id={`compat-${machine.slug}`}
                        className="border-t border-gray-100 bg-gray-50/70 p-5"
                      >
                        <h3 className="mb-3 text-sm font-black uppercase tracking-wide text-gray-500">
                          {machine.code} · {machine.move.name} — Pokémon
                          compatibles
                        </h3>
                        <CompatiblePokemonGrid ids={machine.compatible} />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600 shadow-sm">
              No hay MT, MO o DT que coincidan con los filtros en{' '}
              {game.shortTitle}.
            </p>
          )}
        </>
      )}
    </div>
  );
}
