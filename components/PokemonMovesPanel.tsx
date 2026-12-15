'use client';

import Link from 'next/link';
import { useState } from 'react';
import { TYPE_COLORS, getTypeLabel } from '@/lib/pokemon';
import { DAMAGE_CLASS_LABELS } from '@/lib/reference';
import type { PokemonLearnsetData } from '@/types/reference';

interface GameOption {
  slug: string;
  label: string;
}

interface PokemonMovesPanelProps {
  pokemonId: number;
  pokemonName: string;
  games: GameOption[];
  initialData: PokemonLearnsetData;
}

type MoveTab = 'machine' | 'levelUp' | 'tutor' | 'egg';

function firstAvailableTab(data: PokemonLearnsetData): MoveTab {
  if (data.machine.length > 0) return 'machine';
  if (data.levelUp.length > 0) return 'levelUp';
  if (data.tutor.length > 0) return 'tutor';
  if (data.egg.length > 0) return 'egg';
  return 'machine';
}

export default function PokemonMovesPanel({
  pokemonId,
  pokemonName,
  games,
  initialData,
}: PokemonMovesPanelProps) {
  const [gameSlug, setGameSlug] = useState(initialData.game.slug);
  const [data, setData] = useState<PokemonLearnsetData>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<MoveTab>(() => firstAvailableTab(initialData));

  const handleGameChange = async (nextSlug: string) => {
    setGameSlug(nextSlug);
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `/api/pokemon/${pokemonId}/learnset?juego=${encodeURIComponent(nextSlug)}`
      );
      if (!response.ok) throw new Error('No se pudieron cargar los movimientos');
      const nextData = (await response.json()) as PokemonLearnsetData;
      setData(nextData);
      setTab(firstAvailableTab(nextData));
    } catch {
      setError('No se pudieron cargar los movimientos de este juego.');
    } finally {
      setLoading(false);
    }
  };

  const tutorLabel =
    data.game.slug === 'legends-arceus' ? 'Move Shop' : 'Tutor';
  const tabs: Array<{ id: MoveTab; label: string; count: number }> = [
    { id: 'machine', label: 'MT / MO / DT', count: data.machine.length },
    { id: 'levelUp', label: 'Por nivel', count: data.levelUp.length },
    { id: 'tutor', label: tutorLabel, count: data.tutor.length },
    { id: 'egg', label: 'Huevo', count: data.egg.length },
  ];

  const renderMoveRow = (
    move: {
      slug: string;
      name: string;
      type: string;
      damageClass: string;
      power: number | null;
      accuracy: number | null;
      pp: number | null;
    },
    extra?: string
  ) => (
    <li
      key={`${extra ?? ''}-${move.slug}`}
      className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
    >
      {extra && (
        <span className="min-w-10 flex-none rounded-lg bg-red-50 px-2 py-0.5 text-center text-[11px] font-black text-red-700">
          {extra}
        </span>
      )}
      <Link
        href={`/movimientos/${move.slug}`}
        className="min-w-0 flex-1 truncate font-bold text-gray-900 hover:text-red-600"
      >
        {move.name}
      </Link>
      <span
        className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase text-white ${
          TYPE_COLORS[move.type] ?? 'bg-gray-400'
        }`}
      >
        {getTypeLabel(move.type)}
      </span>
      <span className="text-[10px] font-semibold text-gray-500">
        {DAMAGE_CLASS_LABELS[move.damageClass] ?? move.damageClass}
      </span>
      <span className="text-[10px] font-semibold text-gray-500">
        Pot. {move.power ?? '—'} · Prec. {move.accuracy ?? '—'} · PP{' '}
        {move.pp ?? '—'}
      </span>
    </li>
  );

  return (
    <section
      id="movimientos"
      className="scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-900">
            Movimientos y MT compatibles
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Movimientos que puede aprender {pokemonName} según el juego.
          </p>
        </div>
        <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
          <label
            htmlFor="pokemon-moves-game"
            className="flex-none text-sm font-bold text-gray-700"
          >
            Juego
          </label>
          <select
            id="pokemon-moves-game"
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
            onClick={() => setTab(entry.id)}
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
      ) : (
        <div className="mt-4">
          {tab === 'machine' && (
            <>
              {data.machine.length > 0 ? (
                <div className="max-h-[28rem] space-y-1.5 overflow-y-auto pr-1">
                  <ul className="space-y-1.5">
                    {data.machine.map((move) =>
                      renderMoveRow(
                        move,
                        `${move.code}`
                      )
                    )}
                  </ul>
                </div>
              ) : (
                <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  No hay MT, MO ni DT compatibles registradas para este Pokémon
                  en {data.game.shortTitle}.
                </p>
              )}
            </>
          )}
          {tab === 'levelUp' &&
            (data.levelUp.length > 0 ? (
              <div className="max-h-[28rem] overflow-y-auto pr-1">
                <ul className="space-y-1.5">
                  {data.levelUp.map((move) =>
                    renderMoveRow(
                      move,
                      `Nv. ${move.level}`
                    )
                  )}
                </ul>
              </div>
            ) : (
              <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                No hay movimientos por nivel registrados en {data.game.shortTitle}.
              </p>
            ))}
          {(tab === 'tutor' || tab === 'egg') &&
            (() => {
              const list = tab === 'tutor' ? data.tutor : data.egg;
              return list.length > 0 ? (
                <div className="max-h-[28rem] overflow-y-auto pr-1">
                  <ul className="space-y-1.5">
                    {list.map((move) => renderMoveRow(move))}
                  </ul>
                </div>
              ) : (
                <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  No hay movimientos de{' '}
                  {tab === 'tutor'
                    ? data.game.slug === 'legends-arceus'
                      ? 'Move Shop'
                      : 'tutor'
                    : 'huevo'}{' '}
                  registrados en {data.game.shortTitle}.
                </p>
              );
            })()}
        </div>
      )}

      <p className="mt-3 text-[11px] text-gray-400">
        Pulsa cualquier movimiento para ver su ficha completa. Datos de PokeAPI
        para {data.game.shortTitle}.
      </p>
    </section>
  );
}
