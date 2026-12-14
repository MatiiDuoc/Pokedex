import 'server-only';
import abilitiesJson from '@/data/reference/abilities.json';
import itemsJson from '@/data/reference/items.json';
import machinesJson from '@/data/reference/machines.json';
import { MACHINE_GAMES, getItemGameBySlug } from '@/lib/reference-games';
import {
  getAbilityDescriptionForGame,
  isItemAvailableInGame,
  normalizeSearchText,
} from '@/lib/reference';
import type {
  AbilitiesData,
  AbilityEntry,
  AbilitySummary,
  ItemCategoryEntry,
  ItemEntry,
  ItemsData,
  MachineEntry,
  MachinesData,
  ReferenceGame,
  SearchAbilityResult,
  SearchItemResult,
  SearchMachineResult,
} from '@/types/reference';

const abilitiesPayload = abilitiesJson as unknown as AbilitiesData;
const itemsPayload = itemsJson as unknown as ItemsData;
const machinesPayload = machinesJson as unknown as MachinesData;

export const abilities: AbilityEntry[] = abilitiesPayload.abilities;
export const itemCategories: ItemCategoryEntry[] = itemsPayload.categories;
export const items: ItemEntry[] = itemsPayload.items;
export const machinesByVersionGroup = machinesPayload.versionGroups;

const abilitiesBySlug = new Map(abilities.map((ability) => [ability.slug, ability]));
const itemsBySlug = new Map(items.map((item) => [item.slug, item]));

export function getAbilityBySlug(slug: string): AbilityEntry | undefined {
  return abilitiesBySlug.get(slug);
}

export function getItemBySlug(slug: string): ItemEntry | undefined {
  return itemsBySlug.get(slug);
}

export function getAbilitySummary(ability: AbilityEntry): AbilitySummary {
  return {
    slug: ability.slug,
    name: ability.name,
    nameEn: ability.nameEn,
    generation: ability.generation,
    effect: ability.effect,
    effectLanguage: ability.effectLanguage,
    pokemonCount: ability.pokemon.length,
  };
}

export function getAbilitySummaries(): AbilitySummary[] {
  return abilities
    .map(getAbilitySummary)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

export function getAbilityGameDescription(
  ability: AbilityEntry,
  gameSlug: string
): string | null {
  const game = getItemGameBySlug(gameSlug);
  if (!game) return null;
  return getAbilityDescriptionForGame(ability, game)?.text ?? null;
}

export function getMachinesForVersionGroup(versionGroup: string): MachineEntry[] {
  return machinesByVersionGroup[versionGroup]?.machines ?? [];
}

export function getMachinesForGame(game: ReferenceGame): MachineEntry[] {
  if (!game.machineVersionGroup) return [];
  return getMachinesForVersionGroup(game.machineVersionGroup);
}

export function getMachineGameSummaries(): Array<{
  game: ReferenceGame;
  machineCount: number;
}> {
  return MACHINE_GAMES.map((game) => ({
    game,
    machineCount: getMachinesForGame(game).length,
  }));
}

export interface ItemQueryOptions {
  gameSlug?: string;
  query?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}

export interface ItemQueryResult {
  game: ReferenceGame | null;
  items: ItemEntry[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}

function itemMatchScore(item: ItemEntry, query: string): number {
  const fields: Array<[string, number]> = [
    [item.name, 100],
    [item.nameEn, 90],
    [item.slug, 85],
    [item.categoryLabel, 40],
    [item.effect, 25],
    ...item.descriptions.map((description): [string, number] => [
      description.text,
      20,
    ]),
  ];

  let best = 0;
  for (const [value, weight] of fields) {
    const normalized = normalizeSearchText(value);
    if (!normalized) continue;
    let score = 0;
    if (normalized === query) score = weight + 60;
    else if (normalized.startsWith(query)) score = weight + 30;
    else if (normalized.includes(query)) score = weight;
    if (score > best) best = score;
  }
  return best;
}

export function queryItems(options: ItemQueryOptions = {}): ItemQueryResult {
  const pageSize = Math.min(120, Math.max(12, options.pageSize ?? 48));
  const requestedPage = Math.max(1, Math.floor(options.page ?? 1));
  const game = options.gameSlug ? getItemGameBySlug(options.gameSlug) ?? null : null;
  const normalizedQuery = normalizeSearchText(options.query ?? '');
  const category = options.category ?? '';

  let pool = items;
  if (game) {
    pool = pool.filter((item) => isItemAvailableInGame(item, game));
  }
  if (category) {
    pool = pool.filter((item) => item.category === category);
  }

  if (normalizedQuery) {
    const scored = pool
      .map((item) => ({ item, score: itemMatchScore(item, normalizedQuery) }))
      .filter((entry) => entry.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score || a.item.name.localeCompare(b.item.name, 'es')
      );
    pool = scored.map((entry) => entry.item);
  } else {
    pool = [...pool].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }

  const total = pool.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;

  return {
    game,
    items: pool.slice(start, start + pageSize),
    total,
    page,
    totalPages,
    pageSize,
  };
}

function fieldScore(value: string, query: string, weight: number): number {
  const normalized = normalizeSearchText(value);
  if (!normalized) return 0;
  if (normalized === query) return weight + 60;
  if (normalized.startsWith(query)) return weight + 30;
  if (normalized.includes(query)) return weight;
  return 0;
}

export function searchAbilities(
  query: string,
  limit = 8
): SearchAbilityResult[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  return abilities
    .map((ability) => {
      let best = Math.max(
        fieldScore(ability.name, normalizedQuery, 100),
        fieldScore(ability.nameEn, normalizedQuery, 90),
        fieldScore(ability.slug, normalizedQuery, 85),
        fieldScore(ability.effect, normalizedQuery, 25)
      );
      for (const description of ability.descriptions) {
        best = Math.max(best, fieldScore(description.text, normalizedQuery, 20));
      }
      return { ability, score: best };
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.ability.name.localeCompare(b.ability.name, 'es')
    )
    .slice(0, limit)
    .map(({ ability }) => ({
      slug: ability.slug,
      name: ability.name,
      nameEn: ability.nameEn,
      generation: ability.generation,
      effect: ability.effect,
    }));
}

export function searchItems(query: string, limit = 8): SearchItemResult[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  return items
    .map((item) => ({ item, score: itemMatchScore(item, normalizedQuery) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.item.name.localeCompare(b.item.name, 'es')
    )
    .slice(0, limit)
    .map(({ item }) => ({
      slug: item.slug,
      name: item.name,
      category: item.category,
      categoryLabel: item.categoryLabel,
      effect: item.effect,
    }));
}

export function searchMachines(
  query: string,
  limit = 8
): SearchMachineResult[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  const results: Array<{ result: SearchMachineResult; score: number; year: number }> =
    [];

  for (const game of MACHINE_GAMES) {
    if (!game.machineVersionGroup) continue;
    for (const machine of getMachinesForGame(game)) {
      const score = Math.max(
        fieldScore(machine.code, normalizedQuery, 100),
        fieldScore(machine.slug, normalizedQuery, 90),
        fieldScore(machine.move.name, normalizedQuery, 85),
        fieldScore(machine.move.nameEn, normalizedQuery, 80),
        fieldScore(machine.move.slug, normalizedQuery, 75),
        fieldScore(machine.move.description, normalizedQuery, 25)
      );
      if (score <= 0) continue;
      results.push({
        result: {
          gameSlug: game.slug,
          gameTitle: game.shortTitle,
          machineSlug: machine.slug,
          code: machine.code,
          kind: machine.kind,
          moveName: machine.move.name,
          moveType: machine.move.type,
          moveDescription: machine.move.description,
        },
        score,
        year: game.releaseYear,
      });
    }
  }

  return results
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.year - a.year ||
        a.result.code.localeCompare(b.result.code, 'es')
    )
    .slice(0, limit)
    .map((entry) => entry.result);
}
