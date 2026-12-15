'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  getPokemonArtworkUrl,
  getPokemonDisplayName,
  getPokemonSpriteUrl,
} from '@/lib/pokemon-names';
import { formatDexNumber } from '@/lib/pokemon';
import type { MoveLearnersData } from '@/types/reference';

interface GameOption {
  slug: string;
  label: string;
}

interface MoveLearnersPanelProps {
  moveSlug: string;
  moveName: string;
  games: GameOption[];
  initialData: MoveLearnersData;
}

type LearnerTab = 'machine' | 'levelUp' | 'tutor' | 'egg';

function firstAvailableTab(data: MoveLearnersData): LearnerTab {
  if (data.machine.length > 0) return 'machine';
  if (data.levelUp.length > 0) return 'levelUp';
  if (data.tutor.length > 0) return 'tutor';
  if (data.egg.length > 0) return 'egg';
  return 'machine';
}

function PokemonChip({
  pokemonId,
  badge,
}: {
  pokemonId: number;
  badge?: string;
}) {
  return (
    <Link
      href={`/pokedex/${pokemonId}`}
      className="flex min-w-0 items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 transition hover:border-red-200 hover:bg-red-50"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={getPokemonSpriteUrl(pokemonId)}
        alt=""
        loading="lazy"
        className="h-10 w-10 flex-none object-contain"
        onError={(event) => {
          const image = event.currentTarget;
          image.onerror = null;
          image.src = getPokemonArtworkUrl(pokemonId);
        }}
      />
      <span className="min-w-0">
        <span className="block truncate text-xs font-bold text-gray-900">
          {getPokemonDisplayName(pokemonId)}
        </span>
        <span className="block text-[10px] text-gray-500">
          {formatDexNumber(pokemonId)}
        </span>
        {badge && (
          <span className="mt-0.5 inline-block rounded-full bg-red-50 px-1.5 py-0.5 text-[9px] font-bold text-red-700">
            {badge}
          </span>
        )}
      </span>
    </Link>
  );
}

export default function MoveLearnersPanel({
  moveSlug,
  moveName,
  games,
  initialData,
}: MoveLearnersPanelProps) {
  const [gameSlug, setGameSlug] = useState(initialData.game.slug);
  const [data, setData] = useState<MoveLearnersData>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<LearnerTab>(() =>
    firstAvailableTab(initialData)
  );
  const [showAll, setShowAll] = useState(false);

  const handleGameChange = async (nextSlug: string) => {
    setGameSlug(nextSlug);
    setLoading(true);
    setError('');
    setShowAll(false);
    try {
      const response = await fetch(
        `/api/moves/${encodeURIComponent(moveSlug)}/learners?juego=${encodeURIComponent(nextSlug)}`
      );
      if (!response.ok) throw new Error('No se pudieron cargar los datos');
      const nextData = (await response.json()) as MoveLearnersData;
      setData(nextData);
      setTab(firstAvailableTab(nextData));
    } catch {
      setError('No se pudieron cargar los Pokémon que aprenden este movimiento.');
    } finally {
      setLoading(false);
    }
  };

  const levelUpByPokemon = useMemo(() => {
    const map = new Map<number, number[]>();
    for (const entry of data.levelUp) {
      const levels = map.get(entry.pokemonId) ?? [];
      if (!levels.includes(entry.level)) levels.push(entry.level);
      map.set(entry.pokemonId, levels);
    }
    return [...map.entries()]
      .map(([pokemonId, levels]) => ({
        pokemonId,
        levels: levels.sort((a, b) => a - b),
      }))
      .sort((a, b) => a.pokemonId - b.pokemonId);
  }, [data.levelUp]);

  const machinePokemon = useMemo(() => {
    const set = new Set<number>();
    for (const machine of data.machine) {
      for (const id of machine.compatible) set.add(id);
    }
    return [...set].sort((a, b) => a - b);
  }, [data.machine]);

  const tutorLabel =
    data.game.slug === 'legends-arceus' ? 'Move Shop' : 'Tutor';
  const tabs: Array<{ id: LearnerTab; label: string; count: number }> = [
    { id: 'machine', label: 'MT / MO / DT', count: machinePokemon.length },
    { id: 'levelUp', label: 'Por nivel', count: levelUpByPokemon.length },
    { id: 'tutor', label: tutorLabel, count: data.tutor.length },
    { id: 'egg', label: 'Huevo', count: data.egg.length },
  ];

  const visibleLimit = showAll ? Infinity : 48;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-900">
            Pokémon que aprenden {moveName}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Elige un juego para ver cómo se aprende el movimiento.
          </p>
        </div>
        <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
          <label
            htmlFor="move-learners-game"
            className="flex-none text-sm font-bold text-gray-700"
          >
            Juego
          </label>
          <select
            id="move-learners-game"
            value={gameSlug}
            onChange={(event) => void handleGameChange(event.target.value)}
            disabled={loading}
            className="w-full min-w-0 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 sm:w-auto sm:max-w-xs"
          >
            {games.map((game) => (
              <option key={game.slug} value={game.slug}>
                {game.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => {
              setTab(entry.id);
              setShowAll(false);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              tab === entry.id
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {entry.label} ({entry.count})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-4 rounded-xl bg-gray-50 p-6 text-center text-sm font-semibold text-gray-500">
          Cargando movimientos de {data.game.shortTitle}...
        </p>
      ) : tab === 'machine' ? (
        data.machine.length === 0 ? (
          <p className="mt-4 rounded-xl bg-gray-50 p-5 text-sm text-gray-600">
            Este movimiento no se enseña con MT, MO ni DT en{' '}
            {data.game.shortTitle}.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              {data.machine.map((machine) => (
                <Link
                  key={machine.machineSlug}
                  href={`/mt/${gameSlug}#machine-${machine.machineSlug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700"
                >
                  {machine.code}
                  <span className="text-white/80">
                    ({machine.compatible.length} compatibles)
                  </span>
                </Link>
              ))}
            </div>
            {machinePokemon.length > 0 ? (
              <>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {machinePokemon
                    .slice(0, visibleLimit)
                    .map((pokemonId) => (
                      <li key={pokemonId}>
                        <PokemonChip pokemonId={pokemonId} />
                      </li>
                    ))}
                </ul>
                {machinePokemon.length > 48 && (
                  <button
                    type="button"
                    onClick={() => setShowAll((value) => !value)}
                    className="rounded-xl bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-200"
                  >
                    {showAll
                      ? 'Mostrar menos'
                      : `Ver los ${machinePokemon.length} Pokémon`}
                  </button>
                )}
              </>
            ) : (
              <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                No hay Pokémon compatibles registrados con esta máquina.
              </p>
            )}
          </div>
        )
      ) : tab === 'levelUp' ? (
        levelUpByPokemon.length === 0 ? (
          <p className="mt-4 rounded-xl bg-gray-50 p-5 text-sm text-gray-600">
            Ningún Pokémon aprende {moveName} por nivel en {data.game.shortTitle}.
          </p>
        ) : (
          <>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {levelUpByPokemon.slice(0, visibleLimit).map((entry) => (
                <li key={entry.pokemonId}>
                  <PokemonChip
                    pokemonId={entry.pokemonId}
                    badge={`Nv. ${entry.levels.join(', ')}`}
                  />
                </li>
              ))}
            </ul>
            {levelUpByPokemon.length > 48 && (
              <button
                type="button"
                onClick={() => setShowAll((value) => !value)}
                className="mt-3 rounded-xl bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-200"
              >
                {showAll
                  ? 'Mostrar menos'
                  : `Ver los ${levelUpByPokemon.length} Pokémon`}
              </button>
            )}
          </>
        )
      ) : (
        (() => {
          const ids = tab === 'tutor' ? data.tutor : data.egg;
          if (ids.length === 0) {
            return (
              <p className="mt-4 rounded-xl bg-gray-50 p-5 text-sm text-gray-600">
                No hay Pokémon que aprendan {moveName}{' '}
                {tab === 'tutor'
                  ? data.game.slug === 'legends-arceus'
                    ? 'en el Move Shop'
                    : 'por tutor'
                  : 'por huevo'}{' '}
                en {data.game.shortTitle}.
              </p>
            );
          }
          return (
            <>
              <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {ids.slice(0, visibleLimit).map((pokemonId) => (
                  <li key={pokemonId}>
                    <PokemonChip pokemonId={pokemonId} />
                  </li>
                ))}
              </ul>
              {ids.length > 48 && (
                <button
                  type="button"
                  onClick={() => setShowAll((value) => !value)}
                  className="mt-3 rounded-xl bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-200"
                >
                  {showAll ? 'Mostrar menos' : `Ver los ${ids.length} Pokémon`}
                </button>
              )}
            </>
          );
        })()
      )}

      {!loading && (
        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-gray-400">
          <Search className="h-3 w-3" />
          Aprendizaje según los datos de PokeAPI para {data.game.shortTitle}.
        </p>
      )}
    </div>
  );
}
