import 'server-only';
import abilitiesJson from '@/data/reference/abilities.json';
import type { AbilitiesData } from '@/types/reference';

export interface AbilityOption {
  slug: string;
  label: string;
  generation: number;
}

let cachedOptions: AbilityOption[] | null = null;

/**
 * Opciones para el filtro de habilidades de la Pokédex: todas las habilidades
 * con al menos un Pokémon asociado, con su nombre en español.
 */
export function getAbilityFilterOptions(): AbilityOption[] {
  if (cachedOptions) return cachedOptions;
  const data = abilitiesJson as unknown as AbilitiesData;
  cachedOptions = data.abilities
    .filter((ability) => ability.pokemon.length > 0)
    .map((ability) => ({
      slug: ability.slug,
      label: ability.name,
      generation: ability.generation,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'es'));
  return cachedOptions;
}
