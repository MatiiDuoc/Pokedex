import pokemonNames from '@/data/reference/pokemon-names.json';
import { formatPokemonName } from '@/lib/pokemon';

const NAMES = pokemonNames as string[];

export function getPokemonSlug(id: number): string {
  return NAMES[id - 1] ?? `pokemon-${id}`;
}

export function getPokemonDisplayName(id: number): string {
  return formatPokemonName(getPokemonSlug(id));
}

export function getPokemonArtworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function getPokemonSpriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

const normalizedSearchText = new Map<number, string>();

/** Texto normalizado (slug + nombre visible) para búsquedas por Pokémon. */
export function getPokemonSearchText(id: number): string {
  const cached = normalizedSearchText.get(id);
  if (cached !== undefined) return cached;
  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const text = `${normalize(getPokemonSlug(id))} ${normalize(
    getPokemonDisplayName(id)
  )}`;
  normalizedSearchText.set(id, text);
  return text;
}
