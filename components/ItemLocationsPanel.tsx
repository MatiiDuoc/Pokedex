'use client';

import Link from 'next/link';
import { useState } from 'react';
import { MapPin, Package } from 'lucide-react';
import {
  getPokemonArtworkUrl,
  getPokemonDisplayName,
  getPokemonSpriteUrl,
} from '@/lib/pokemon-names';
import { formatDexNumber } from '@/lib/pokemon';
import {
  formatAcquisitionCost,
  getAcquisitionSubtypeLabel,
  getAcquisitionTypeLabel,
} from '@/lib/reference';
import type { AcquisitionEntry, HeldByEntry } from '@/types/reference';

export interface ItemGameLocations {
  slug: string;
  label: string;
  generation: number;
  acquisitions: AcquisitionEntry[];
  heldBy: HeldByEntry[];
}

interface ItemLocationsPanelProps {
  itemName: string;
  games: ItemGameLocations[];
  initialGameSlug: string;
  versionNames: Record<string, string>;
}

function AcquisitionCard({ entry }: { entry: AcquisitionEntry }) {
  const subtype = getAcquisitionSubtypeLabel(entry.subtype);
  const cost = formatAcquisitionCost(entry);
  return (
    <li className="rounded-xl border border-gray-200 bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-800">
          {getAcquisitionTypeLabel(entry.type)}
        </span>
        {subtype && (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600">
            {subtype}
          </span>
        )}
        {entry.hidden && (
          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700">
            Oculto
          </span>
        )}
        {entry.repeatable && (
          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
            Repetible
          </span>
        )}
        {cost && (
          <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            {cost}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-sm font-bold text-gray-900">
        {entry.location ?? 'Sin ubicación concreta'}
      </p>
      {entry.detail && (
        <details className="mt-1.5">
          <summary className="cursor-pointer text-[11px] font-bold text-amber-700 hover:text-amber-900">
            {entry.location
              ? 'Ver detalle adicional (fuente en inglés)'
              : 'Ver cómo obtenerlo (fuente en inglés)'}
          </summary>
          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            {entry.detail}
          </p>
        </details>
      )}
      {(entry.unlock || entry.notes || entry.badge || entry.probability) && (
        <div className="mt-1.5 space-y-0.5 text-[11px] text-gray-500">
          {entry.unlock && <p>Requisito: {entry.unlock}</p>}
          {entry.notes && <p>{entry.notes}</p>}
          {entry.badge && <p>Requiere: {entry.badge}</p>}
          {entry.probability !== undefined && (
            <p>Probabilidad: {entry.probability}%</p>
          )}
        </div>
      )}
    </li>
  );
}

export default function ItemLocationsPanel({
  itemName,
  games,
  initialGameSlug,
  versionNames,
}: ItemLocationsPanelProps) {
  const [selectedSlug, setSelectedSlug] = useState(initialGameSlug);
  const selected =
    games.find((game) => game.slug === selectedSlug) ?? games[0] ?? null;

  if (!selected) {
    return (
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-gray-900">Dónde encontrarlo</h2>
        <p className="mt-2 text-sm text-gray-600">
          No hay ubicaciones registradas para este objeto.
        </p>
      </section>
    );
  }

  const groups = new Map<string, AcquisitionEntry[]>();
  for (const entry of selected.acquisitions) {
    if (!groups.has(entry.type)) groups.set(entry.type, []);
    groups.get(entry.type)!.push(entry);
  }
  const sortedGroups = [...groups.entries()].sort(([a], [b]) =>
    getAcquisitionTypeLabel(a).localeCompare(getAcquisitionTypeLabel(b), 'es')
  );

  const optionGames = [...games].sort(
    (a, b) => a.generation - b.generation || a.label.localeCompare(b.label, 'es')
  );

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-black text-gray-900">
            <MapPin className="h-5 w-5 text-amber-600" />
            Dónde encontrarlo
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Ubicaciones y métodos para conseguir {itemName} en cada juego.
          </p>
        </div>
        <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
          <label
            htmlFor="item-locations-game"
            className="flex-none text-sm font-bold text-gray-700"
          >
            Juego
          </label>
          <select
            id="item-locations-game"
            value={selected.slug}
            onChange={(event) => setSelectedSlug(event.target.value)}
            className="w-full min-w-0 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 sm:w-auto sm:max-w-xs"
          >
            {optionGames.map((game) => {
              const count = game.acquisitions.length + game.heldBy.length;
              return (
                <option key={game.slug} value={game.slug}>
                  {game.label}
                  {count > 0 ? ` · ${count} ${count === 1 ? 'ubicación' : 'ubicaciones'}` : ' · sin datos'}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <div className="mt-4 space-y-5">
        {sortedGroups.length > 0 ? (
          sortedGroups.map(([type, entries]) => (
            <div key={type}>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-gray-500">
                <Package className="h-3.5 w-3.5" />
                {getAcquisitionTypeLabel(type)} ({entries.length})
              </h3>
              <ul className="space-y-2">
                {entries.map((entry, index) => (
                  <AcquisitionCard
                    key={`${type}-${entry.locationId ?? entry.location ?? 'x'}-${entry.detail ?? ''}-${index}`}
                    entry={entry}
                  />
                ))}
              </ul>
            </div>
          ))
        ) : selected.heldBy.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
            No hay ubicaciones registradas para {itemName} en{' '}
            {selected.label}. Prueba con otro juego o consulta las descripciones
            por juego.
          </p>
        ) : null}

        {selected.heldBy.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-black uppercase tracking-wide text-gray-500">
              Pokémon salvajes que lo llevan ({selected.heldBy.length})
            </h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {selected.heldBy.map((entry) => (
                <li key={`${entry.pokemonId}-${entry.rarity}`}>
                  <Link
                    href={`/pokedex/${entry.pokemonId}`}
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-gray-200 bg-white p-2.5 transition hover:border-amber-200 hover:bg-amber-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getPokemonSpriteUrl(entry.pokemonId)}
                      alt=""
                      loading="lazy"
                      className="h-10 w-10 flex-none object-contain"
                      onError={(event) => {
                        const image = event.currentTarget;
                        image.onerror = null;
                        image.src = getPokemonArtworkUrl(entry.pokemonId);
                      }}
                    />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-gray-900">
                          {getPokemonDisplayName(entry.pokemonId)}
                        </span>
                        <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                          {entry.rarity}%
                        </span>
                      </span>
                      <span className="block text-[10px] text-gray-500">
                        {formatDexNumber(entry.pokemonId)} ·{' '}
                        {entry.versions
                          .map((version) => versionNames[version] ?? version)
                          .join(', ')}
                      </span>
                      {entry.locations && entry.locations.length > 0 && (
                        <span className="mt-0.5 block text-[10px] leading-snug text-gray-500">
                          Zonas: {entry.locations.slice(0, 5).join(', ')}
                          {entry.locations.length > 5
                            ? ` y ${entry.locations.length - 5} más`
                            : ''}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-gray-400">
        Ubicaciones de objetos según PokeDB (los nombres de zona están
        traducidos; el detalle ampliado se conserva en su idioma original). Las
        zonas de Pokémon salvajes se cruzan con los encuentros de PokeAPI.
      </p>
    </section>
  );
}
