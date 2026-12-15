'use client';

import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import {
  DAMAGE_CLASS_LABELS,
  normalizeSearchText,
} from '@/lib/reference';
import {
  getPokemonArtworkUrl,
  getPokemonDisplayName,
  getPokemonSearchText,
  getPokemonSpriteUrl,
} from '@/lib/pokemon-names';
import {
  TYPE_COLORS,
  formatDexNumber,
  getTypeLabel,
} from '@/lib/pokemon';
import { POKEMON_TYPES } from '@/lib/type-chart';
import type { MoveShopMove } from '@/types/reference';

function CompatibleGrid({ ids }: { ids: number[] }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? ids : ids.slice(0, 36);
  if (ids.length === 0) {
    return (
      <p className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-600">
        No hay Pokémon compatibles registrados.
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
          className="mt-3 rounded-xl bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-200"
        >
          {showAll ? 'Mostrar menos' : `Ver los ${ids.length} Pokémon`}
        </button>
      )}
    </div>
  );
}

export default function MoveShopExplorer({ moves }: { moves: MoveShopMove[] }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [damageClass, setDamageClass] = useState('');
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(24);
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalizeSearchText(deferredQuery);

  const availableTypes = useMemo(() => {
    const types = new Set(moves.map((move) => move.type));
    return POKEMON_TYPES.filter((item) => types.has(item));
  }, [moves]);

  const filteredMoves = useMemo(() => {
    return moves.filter((move) => {
      if (type && move.type !== type) return false;
      if (damageClass && move.damageClass !== damageClass) return false;
      if (!normalizedQuery) return true;
      const haystack = normalizeSearchText(
        `${move.name} ${move.nameEn} ${move.slug} ${move.description}`
      );
      if (haystack.includes(normalizedQuery)) return true;
      return move.compatible.some((id) =>
        getPokemonSearchText(id).includes(normalizedQuery)
      );
    });
  }, [moves, type, damageClass, normalizedQuery]);

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <label htmlFor="move-shop-search" className="sr-only">
            Buscar movimiento o Pokémon
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            id="move-shop-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(24);
            }}
            placeholder="Buscar movimiento o Pokémon: Rayo, Terremoto, Pikachu..."
            className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
          />
        </div>
        <div>
          <label htmlFor="move-shop-type" className="sr-only">
            Tipo
          </label>
          <select
            id="move-shop-type"
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setVisibleCount(24);
            }}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 lg:w-40"
          >
            <option value="">Todos los tipos</option>
            {availableTypes.map((item) => (
              <option key={item} value={item}>
                {getTypeLabel(item)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="move-shop-class" className="sr-only">
            Categoría
          </label>
          <select
            id="move-shop-class"
            value={damageClass}
            onChange={(event) => {
              setDamageClass(event.target.value);
              setVisibleCount(24);
            }}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 lg:w-36"
          >
            <option value="">Todas las categorías</option>
            <option value="physical">Físico</option>
            <option value="special">Especial</option>
            <option value="status">Estado</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-gray-500">
          {filteredMoves.length}{' '}
          {filteredMoves.length === 1 ? 'movimiento' : 'movimientos'} en el
          Move Shop
          {normalizedQuery ? ` para “${deferredQuery.trim()}”` : ''}
        </p>
        {(query || type || damageClass) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setType('');
              setDamageClass('');
              setVisibleCount(24);
            }}
            className="text-xs font-bold text-red-600 hover:text-red-700"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {filteredMoves.length > 0 ? (
        <>
          <div className="mt-4 space-y-4">
            {filteredMoves.slice(0, visibleCount).map((move) => {
              const isOpen = openSlug === move.slug;
              return (
                <article
                  key={move.slug}
                  id={`move-shop-${move.slug}`}
                  className={`scroll-mt-28 rounded-2xl border bg-white shadow-sm transition ${
                    isOpen ? 'border-red-200 shadow-md' : 'border-gray-200'
                  }`}
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase text-white ${
                            TYPE_COLORS[move.type] ?? 'bg-gray-400'
                          }`}
                        >
                          {getTypeLabel(move.type)}
                        </span>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold text-gray-600">
                          {DAMAGE_CLASS_LABELS[move.damageClass] ??
                            move.damageClass}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                          Move Shop
                        </span>
                      </div>
                      <h2 className="mt-2 text-2xl font-black text-gray-900">
                        <Link
                          href={`/movimientos/${move.slug}`}
                          className="hover:text-red-600"
                        >
                          {move.name}
                        </Link>
                      </h2>
                      {move.nameEn !== move.name && (
                        <p className="text-xs font-semibold text-gray-400">
                          {move.nameEn}
                        </p>
                      )}
                      <p className="mt-1 text-sm leading-relaxed text-gray-600">
                        {move.description || 'Sin descripción disponible.'}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-gray-700">
                        <span className="rounded-lg bg-gray-50 px-2.5 py-1.5">
                          Potencia:{' '}
                          <strong className="text-gray-900">
                            {move.power ?? '—'}
                          </strong>
                        </span>
                        <span className="rounded-lg bg-gray-50 px-2.5 py-1.5">
                          Precisión:{' '}
                          <strong className="text-gray-900">
                            {move.accuracy ?? '—'}
                          </strong>
                        </span>
                        <span className="rounded-lg bg-gray-50 px-2.5 py-1.5">
                          PP:{' '}
                          <strong className="text-gray-900">
                            {move.pp ?? '—'}
                          </strong>
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-none flex-col items-start gap-2 sm:items-end">
                      <span className="text-xs font-bold text-gray-500">
                        {move.compatible.length}{' '}
                        {move.compatible.length === 1
                          ? 'Pokémon compatible'
                          : 'Pokémon compatibles'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenSlug(isOpen ? null : move.slug)}
                        aria-expanded={isOpen}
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
                    <div className="border-t border-gray-100 bg-gray-50/70 p-5">
                      <h3 className="mb-3 text-sm font-black uppercase tracking-wide text-gray-500">
                        Pokémon que pueden aprender {move.name} en el Move Shop
                      </h3>
                      <CompatibleGrid ids={move.compatible} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {filteredMoves.length > visibleCount && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + 24)}
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-red-600 shadow-sm transition hover:bg-red-50"
              >
                Mostrar más movimientos ({filteredMoves.length - visibleCount}{' '}
                restantes)
              </button>
            </div>
          )}
        </>
      ) : (
        <p className="mt-4 rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600 shadow-sm">
          No hay movimientos del Move Shop que coincidan con los filtros.
        </p>
      )}
    </div>
  );
}
