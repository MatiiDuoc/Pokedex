'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { ItemCategoryEntry } from '@/types/reference';

interface ItemFilterFormProps {
  games: Array<{ slug: string; label: string; generation: number }>;
  categories: ItemCategoryEntry[];
  initialQuery: string;
  initialGame: string;
  initialCategory: string;
}

function buildHref(values: {
  query: string;
  game: string;
  category: string;
}): string {
  const params = new URLSearchParams();
  if (values.query.trim()) params.set('q', values.query.trim());
  if (values.game) params.set('juego', values.game);
  if (values.category) params.set('categoria', values.category);
  const queryString = params.toString();
  return queryString ? `/objetos?${queryString}` : '/objetos';
}

export default function ItemFilterForm({
  games,
  categories,
  initialQuery,
  initialGame,
  initialCategory,
}: ItemFilterFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [game, setGame] = useState(initialGame);
  const [category, setCategory] = useState(initialCategory);

  const categoryGroups = useMemo(() => {
    const groups = new Map<string, ItemCategoryEntry[]>();
    for (const entry of categories) {
      if (!groups.has(entry.pocketLabel)) groups.set(entry.pocketLabel, []);
      groups.get(entry.pocketLabel)!.push(entry);
    }
    return [...groups.entries()].map(([pocketLabel, entries]) => ({
      pocketLabel,
      entries: [...entries].sort((a, b) =>
        a.label.localeCompare(b.label, 'es')
      ),
    }));
  }, [categories]);

  const apply = (next: { query?: string; game?: string; category?: string }) => {
    const values = {
      query: next.query ?? query,
      game: next.game ?? game,
      category: next.category ?? category,
    };
    setQuery(values.query);
    setGame(values.game);
    setCategory(values.category);
    router.push(buildHref(values));
  };

  const hasFilters = Boolean(query.trim() || game || category);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        apply({});
      }}
      className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_auto_auto_auto]"
    >
      <div className="relative">
        <label htmlFor="item-search" className="sr-only">
          Buscar objeto
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          id="item-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar objeto o efecto: Poción, Master Ball, curar parálisis..."
          className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
        />
      </div>

      <div>
        <label htmlFor="item-game" className="sr-only">
          Juego
        </label>
        <select
          id="item-game"
          value={game}
          onChange={(event) => apply({ game: event.target.value })}
          className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 lg:w-52"
        >
          <option value="">Todos los juegos</option>
          {games.map((option) => (
            <option key={option.slug} value={option.slug}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="item-category" className="sr-only">
          Categoría
        </label>
        <select
          id="item-category"
          value={category}
          onChange={(event) => apply({ category: event.target.value })}
          className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 lg:w-56"
        >
          <option value="">Todas las categorías</option>
          {categoryGroups.map((group) => (
            <optgroup key={group.pocketLabel} label={group.pocketLabel}>
              {group.entries.map((entry) => (
                <option key={entry.slug} value={entry.slug}>
                  {entry.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="flex-1 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 lg:flex-none"
        >
          Buscar
        </button>
        {hasFilters && (
          <Link
            href="/objetos"
            className="rounded-xl bg-gray-100 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-200"
          >
            Limpiar
          </Link>
        )}
      </div>
    </form>
  );
}
