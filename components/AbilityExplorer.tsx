'use client';

import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { normalizeSearchText } from '@/lib/reference';
import type { AbilitySummary } from '@/types/reference';

interface AbilityExplorerProps {
  abilities: AbilitySummary[];
  initialQuery?: string;
}

export default function AbilityExplorer({
  abilities,
  initialQuery = '',
}: AbilityExplorerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [generation, setGeneration] = useState('');
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalizeSearchText(deferredQuery);

  const filteredAbilities = useMemo(() => {
    return abilities.filter((ability) => {
      if (generation && ability.generation !== Number(generation)) return false;
      if (!normalizedQuery) return true;
      const haystack = normalizeSearchText(
        `${ability.name} ${ability.nameEn} ${ability.slug} ${ability.effect}`
      );
      return haystack.includes(normalizedQuery);
    });
  }, [abilities, generation, normalizedQuery]);

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_auto]">
        <div className="relative">
          <label htmlFor="ability-search" className="sr-only">
            Buscar habilidad
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            id="ability-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre o efecto: Intimidación, cura heridas, levitación..."
            className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
          />
        </div>
        <div>
          <label htmlFor="ability-generation" className="sr-only">
            Generación
          </label>
          <select
            id="ability-generation"
            value={generation}
            onChange={(event) => setGeneration(event.target.value)}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 md:w-56"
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
        {filteredAbilities.length}{' '}
        {filteredAbilities.length === 1 ? 'habilidad' : 'habilidades'}
        {generation ? ` de la Generación ${generation}` : ''}
      </p>

      {filteredAbilities.length > 0 ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredAbilities.map((ability) => (
            <Link
              key={ability.slug}
              href={`/habilidades/${ability.slug}`}
              className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-black text-gray-900">
                  {ability.name}
                </h2>
                <span className="flex-none rounded-full bg-purple-50 px-2.5 py-1 text-[10px] font-bold text-purple-700">
                  Gen {ability.generation}
                </span>
              </div>
              {ability.nameEn !== ability.name && (
                <p className="mt-0.5 text-xs font-semibold text-gray-400">
                  {ability.nameEn}
                </p>
              )}
              <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">
                {ability.effect || 'Sin descripción disponible.'}
                {ability.effectLanguage === 'en' && (
                  <span className="ml-1 text-[10px] font-semibold text-gray-400">
                    (en inglés)
                  </span>
                )}
              </p>
              <p className="mt-3 text-xs font-bold text-red-600">
                {ability.pokemonCount}{' '}
                {ability.pokemonCount === 1 ? 'especie' : 'especies'} · Ver
                detalle →
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600 shadow-sm">
          No hay habilidades que coincidan con la búsqueda.
        </p>
      )}
    </div>
  );
}
