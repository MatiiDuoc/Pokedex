'use client';

import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  DAMAGE_CLASS_LABELS,
  normalizeSearchText,
} from '@/lib/reference';
import {
  TYPE_COLORS,
  getTypeLabel,
} from '@/lib/pokemon';
import { POKEMON_TYPES } from '@/lib/type-chart';
import type { MoveSummary } from '@/types/reference';

interface MoveExplorerProps {
  moves: MoveSummary[];
  initialQuery?: string;
}

export default function MoveExplorer({
  moves,
  initialQuery = '',
}: MoveExplorerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState('');
  const [damageClass, setDamageClass] = useState('');
  const [generation, setGeneration] = useState('');
  const [visibleCount, setVisibleCount] = useState(48);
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
      if (generation && move.generation !== Number(generation)) return false;
      if (!normalizedQuery) return true;
      const haystack = normalizeSearchText(
        `${move.name} ${move.nameEn} ${move.slug} ${move.effect}`
      );
      return haystack.includes(normalizedQuery);
    });
  }, [moves, type, damageClass, generation, normalizedQuery]);

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <label htmlFor="move-search" className="sr-only">
            Buscar movimiento
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            id="move-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(48);
            }}
            placeholder="Buscar por nombre o efecto: Terremoto, quemar, subir ataque..."
            className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
          />
        </div>
        <div>
          <label htmlFor="move-type" className="sr-only">
            Tipo
          </label>
          <select
            id="move-type"
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setVisibleCount(48);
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
          <label htmlFor="move-class" className="sr-only">
            Categoría
          </label>
          <select
            id="move-class"
            value={damageClass}
            onChange={(event) => {
              setDamageClass(event.target.value);
              setVisibleCount(48);
            }}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 lg:w-36"
          >
            <option value="">Todas las categorías</option>
            <option value="physical">Físico</option>
            <option value="special">Especial</option>
            <option value="status">Estado</option>
          </select>
        </div>
        <div>
          <label htmlFor="move-generation" className="sr-only">
            Generación
          </label>
          <select
            id="move-generation"
            value={generation}
            onChange={(event) => {
              setGeneration(event.target.value);
              setVisibleCount(48);
            }}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 lg:w-44"
          >
            <option value="">Todas las generaciones</option>
            {Array.from({ length: 9 }, (_, index) => index + 1).map((value) => (
              <option key={value} value={value}>
                Generación {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-4 text-sm font-semibold text-gray-500">
        {filteredMoves.length}{' '}
        {filteredMoves.length === 1 ? 'movimiento' : 'movimientos'}
      </p>

      {filteredMoves.length > 0 ? (
        <>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredMoves.slice(0, visibleCount).map((move) => (
            <Link
              key={move.slug}
              href={`/movimientos/${move.slug}`}
              className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-black text-gray-900">
                  {move.name}
                </h2>
                <span className="flex-none rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold text-gray-600">
                  Gen {move.generation}
                </span>
              </div>
              {move.nameEn !== move.name && (
                <p className="mt-0.5 text-xs font-semibold text-gray-400">
                  {move.nameEn}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase text-white ${
                    TYPE_COLORS[move.type] ?? 'bg-gray-400'
                  }`}
                >
                  {getTypeLabel(move.type)}
                </span>
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[10px] font-bold text-gray-600">
                  {DAMAGE_CLASS_LABELS[move.damageClass] ?? move.damageClass}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-gray-600">
                <span className="rounded-lg bg-gray-50 px-2 py-1">
                  Potencia <b className="text-gray-900">{move.power ?? '—'}</b>
                </span>
                <span className="rounded-lg bg-gray-50 px-2 py-1">
                  Precisión <b className="text-gray-900">{move.accuracy ?? '—'}</b>
                </span>
                <span className="rounded-lg bg-gray-50 px-2 py-1">
                  PP <b className="text-gray-900">{move.pp ?? '—'}</b>
                </span>
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">
                {move.effect || 'Sin descripción disponible.'}
                {move.effectLanguage === 'en' && (
                  <span className="ml-1 text-[10px] font-semibold text-gray-400">
                    (en inglés)
                  </span>
                )}
              </p>
              <p className="mt-3 text-xs font-bold text-red-600">
                Ver movimiento y quién lo aprende →
              </p>
            </Link>
          ))}
        </div>
        {filteredMoves.length > visibleCount && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + 48)}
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
          No hay movimientos que coincidan con los filtros.
        </p>
      )}
    </div>
  );
}
