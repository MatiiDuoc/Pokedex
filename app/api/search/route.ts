import { NextRequest, NextResponse } from 'next/server';
import { games } from '@/data/games';
import { formatPokemonName } from '@/lib/pokemon';
import { getPokemonIndex } from '@/services/pokedexIndex';
import {
  searchAbilities,
  searchItems,
  searchMachines,
  searchMoves,
  searchPokemonIdsByAbility,
} from '@/services/referenceData';

export const runtime = 'nodejs';
export const revalidate = 86400;

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function nameScore(name: string, id: string, query: string): number {
  const normalizedName = normalize(name);
  if (id === query || normalizedName === query) return 100;
  if (id.startsWith(query) || normalizedName.startsWith(query)) return 70;
  if (normalizedName.includes(query) || id.includes(query)) return 40;
  return 0;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = normalize(params.get('q') ?? '');

  if (query.length < 1 || query.length > 60) {
    return NextResponse.json(
      {
        pokemon: [],
        games: [],
        abilities: [],
        moves: [],
        machines: [],
        items: [],
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        },
      }
    );
  }

  const rawLimit = Number.parseInt(params.get('limit') ?? '8', 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(20, Math.max(4, rawLimit)) : 8;

  const index = await getPokemonIndex();
  const abilityMatches = searchPokemonIdsByAbility(query);

  const pokemon = index
    .map((entry) => {
      const id = entry.id.toString();
      const directScore = Math.max(
        nameScore(entry.name, id, query),
        nameScore(formatPokemonName(entry.name), id, query)
      );
      const score = Math.max(directScore, abilityMatches.get(entry.id) ?? 0);
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.id - b.entry.id)
    .slice(0, 8)
    .map(({ entry }) => ({
      id: entry.id,
      name: entry.name,
      artworkUrl: entry.artworkUrl,
      shinyArtworkUrl: entry.shinyArtworkUrl,
      legendaryCategory: entry.legendaryCategory,
    }));

  const gameResults = games
    .map((game) => {
      const haystack = normalize(
        `${game.title} ${game.shortTitle} ${game.region} ${game.platform}`
      );
      const score = haystack.includes(query) ? 1 : 0;
      return { game, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => a.game.releaseYear - b.game.releaseYear)
    .slice(0, 5)
    .map(({ game }) => ({
      slug: game.slug,
      title: game.title,
      region: game.region,
      generation: game.generation,
      releaseYear: game.releaseYear,
      category: game.category ?? 'main',
      accent: game.accent,
    }));

  return NextResponse.json(
    {
      pokemon,
      games: gameResults,
      abilities: searchAbilities(query, limit),
      moves: searchMoves(query, limit),
      machines: searchMachines(query, limit),
      items: searchItems(query, limit),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      },
    }
  );
}
