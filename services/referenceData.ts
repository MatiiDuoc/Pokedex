import 'server-only';
import abilitiesJson from '@/data/reference/abilities.json';
import cobbleverseJson from '@/data/reference/cobbleverse.json';
import itemsJson from '@/data/reference/items.json';
import itemLocationsJson from '@/data/reference/item-locations.json';
import machineLocationsJson from '@/data/reference/machine-locations.json';
import machinesJson from '@/data/reference/machines.json';
import moveLearnsetsJson from '@/data/reference/move-learnsets.json';
import movesJson from '@/data/reference/moves.json';
import versionsJson from '@/data/reference/versions.json';
import { getPokemonSearchText } from '@/lib/pokemon-names';
import { MACHINE_GAMES, getItemGameBySlug } from '@/lib/reference-games';
import {
  filterHeldByForGame,
  filterItemAcquisitionsForGame,
  getAbilityDescriptionForGame,
  isItemAvailableInGame,
  normalizeSearchText,
} from '@/lib/reference';
import type {
  AbilitiesData,
  AbilityEntry,
  AbilitySummary,
  AcquisitionEntry,
  HeldByEntry,
  ItemCategoryEntry,
  ItemEntry,
  ItemLocationData,
  ItemLocationsData,
  ItemsData,
  LearnsetMoveInfo,
  MachineEntry,
  MachineListItem,
  MachineLocationEntry,
  MachineLocationsData,
  MachineMove,
  MachinesData,
  MoveEntry,
  MoveLearnersData,
  MoveLearnsetsData,
  MoveShopMove,
  MovesData,
  MoveSummary,
  PokemonLearnsetData,
  ReferenceGame,
  SearchAbilityResult,
  SearchItemResult,
  SearchMachineResult,
  SearchMoveResult,
  VersionsData,
} from '@/types/reference';

const abilitiesPayload = abilitiesJson as unknown as AbilitiesData;
const itemsPayload = itemsJson as unknown as ItemsData;
const machinesPayload = machinesJson as unknown as MachinesData;
const movesPayload = movesJson as unknown as MovesData;
const learnsetsPayload = moveLearnsetsJson as unknown as MoveLearnsetsData;
const itemLocationsPayload = itemLocationsJson as unknown as ItemLocationsData;
const machineLocationsPayload =
  machineLocationsJson as unknown as MachineLocationsData;
const versionsPayload = versionsJson as unknown as VersionsData;

interface CobbleverseData {
  items: ItemEntry[];
  categories: ItemCategoryEntry[];
  itemLocations: Record<string, ItemLocationData>;
  machines: MachineEntry[];
  machineLocations: Record<string, MachineLocationEntry>;
}

const cobbleverse = cobbleverseJson as unknown as CobbleverseData;

const baseItemSlugs = new Set(itemsPayload.items.map((item) => item.slug));
const cobbleverseExistingSlugs = new Set(
  Object.keys(cobbleverse.itemLocations).filter((slug) => baseItemSlugs.has(slug))
);

const mergedBaseItems = itemsPayload.items.map((item) => {
  if (!cobbleverseExistingSlugs.has(item.slug)) return item;
  return {
    ...item,
    versionGroups: Array.from(
      new Set([...item.versionGroups, 'cobbleverse'])
    ).sort(),
    generations: Array.from(new Set([...item.generations, 9])).sort(
      (a, b) => a - b
    ),
  };
});

const mergedItemsBySlug = new Map<string, ItemEntry>();
for (const item of mergedBaseItems) mergedItemsBySlug.set(item.slug, item);
for (const item of cobbleverse.items) {
  if (!mergedItemsBySlug.has(item.slug)) {
    mergedItemsBySlug.set(item.slug, item);
  }
}

const mergedItemCategoriesBySlug = new Map<string, ItemCategoryEntry>();
for (const category of itemsPayload.categories) {
  mergedItemCategoriesBySlug.set(category.slug, category);
}
for (const category of cobbleverse.categories) {
  if (!mergedItemCategoriesBySlug.has(category.slug)) {
    mergedItemCategoriesBySlug.set(category.slug, category);
  }
}

const mergedItemLocations: Record<string, ItemLocationData> = {
  ...itemLocationsPayload.items,
};
for (const [slug, data] of Object.entries(cobbleverse.itemLocations)) {
  const existing = mergedItemLocations[slug];
  if (!existing) {
    mergedItemLocations[slug] = {
      ...data,
      acquisitions: data.acquisitions ?? [],
    };
    continue;
  }
  const acquisitions = [...(existing.acquisitions ?? [])];
  for (const acquisition of data.acquisitions ?? []) {
    const exists = acquisitions.some(
      (entry) =>
        entry.type === acquisition.type &&
        entry.location === acquisition.location &&
        entry.detail === acquisition.detail &&
        entry.versionGroups.some((vg) => acquisition.versionGroups.includes(vg))
    );
    if (!exists) acquisitions.push(acquisition);
  }
  const evolutions = [...(existing.evolutions ?? [])];
  for (const evolution of data.evolutions ?? []) {
    const exists = evolutions.some(
      (entry) =>
        entry.fromId === evolution.fromId &&
        entry.toId === evolution.toId &&
        entry.kind === evolution.kind
    );
    if (!exists) evolutions.push(evolution);
  }
  mergedItemLocations[slug] = {
    ...existing,
    acquisitions,
    ...(evolutions.length > 0 ? { evolutions } : {}),
  };
}

export const abilities: AbilityEntry[] = abilitiesPayload.abilities;
export const itemCategories: ItemCategoryEntry[] = [
  ...mergedItemCategoriesBySlug.values(),
];
export const items: ItemEntry[] = [...mergedItemsBySlug.values()];
export const machinesByVersionGroup: Record<
  string,
  { machines: MachineEntry[] }
> = {
  ...machinesPayload.versionGroups,
  cobbleverse: { machines: cobbleverse.machines },
};
export const moves: MoveEntry[] = movesPayload.moves;
export const moveLearnsets = learnsetsPayload.learnsets;
export const itemLocations = mergedItemLocations;
export const machineLocationsByVersionGroup: Record<
  string,
  Record<string, MachineLocationEntry>
> = {
  ...machineLocationsPayload.versionGroups,
  cobbleverse: cobbleverse.machineLocations,
};
export const versionsData = versionsPayload;

const abilitiesBySlug = new Map(abilities.map((ability) => [ability.slug, ability]));
const itemsBySlug = new Map(items.map((item) => [item.slug, item]));
const movesBySlug = new Map(moves.map((move) => [move.slug, move]));

export function getAbilityBySlug(slug: string): AbilityEntry | undefined {
  return abilitiesBySlug.get(slug);
}

export function getItemBySlug(slug: string): ItemEntry | undefined {
  return itemsBySlug.get(slug);
}

export function getMoveBySlug(slug: string): MoveEntry | undefined {
  return movesBySlug.get(slug);
}

export function getItemLocationData(slug: string): ItemLocationData | undefined {
  return itemLocations[slug];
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

export function getMoveSummary(move: MoveEntry): MoveSummary {
  return {
    slug: move.slug,
    name: move.name,
    nameEn: move.nameEn,
    generation: move.generation,
    type: move.type,
    damageClass: move.damageClass,
    power: move.power,
    accuracy: move.accuracy,
    pp: move.pp,
    effect: move.effect,
    effectLanguage: move.effectLanguage,
  };
}

export function getMoveSummaries(): MoveSummary[] {
  return moves
    .map(getMoveSummary)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

function machineToMoveInfo(move: MachineMove): LearnsetMoveInfo {
  return {
    slug: move.slug,
    name: move.name,
    type: move.type,
    damageClass: move.damageClass,
    power: move.power,
    accuracy: move.accuracy,
    pp: move.pp,
    description: move.description,
  };
}

function entryToMoveInfo(move: MoveEntry): LearnsetMoveInfo {
  return {
    slug: move.slug,
    name: move.name,
    type: move.type,
    damageClass: move.damageClass,
    power: move.power,
    accuracy: move.accuracy,
    pp: move.pp,
    description: move.effect,
  };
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

export function getMachineLocationForGame(
  game: ReferenceGame,
  machineSlug: string
) {
  if (!game.machineVersionGroup) return null;
  return (
    machineLocationsByVersionGroup[game.machineVersionGroup]?.[machineSlug] ??
    null
  );
}

export function getMachinesForGameSlim(
  game: ReferenceGame
): MachineListItem[] {
  return getMachinesForGame(game).map((machine) => ({
    slug: machine.slug,
    code: machine.code,
    kind: machine.kind,
    number: machine.number,
    move: machine.move,
    compatibleCount: machine.compatible.length,
    locations: getMachineLocationForGame(game, machine.slug),
  }));
}

export function getMachineCompatibleForGame(
  game: ReferenceGame,
  machineSlug: string
): number[] | null {
  const machine = getMachinesForGame(game).find(
    (entry) => entry.slug === machineSlug
  );
  return machine ? machine.compatible : null;
}

export function searchMachineSlugsByPokemon(
  game: ReferenceGame,
  query: string
): string[] {
  const normalized = normalizeSearchText(query);
  if (normalized.length < 2) return [];
  const matchingPokemonIds = new Set<number>();
  for (let id = 1; id <= 1025; id += 1) {
    if (getPokemonSearchText(id).includes(normalized)) {
      matchingPokemonIds.add(id);
    }
  }
  if (matchingPokemonIds.size === 0) return [];
  return getMachinesForGame(game)
    .filter((machine) =>
      machine.compatible.some((id) => matchingPokemonIds.has(id))
    )
    .map((machine) => machine.slug);
}

export function getItemLocationsForGame(
  itemSlug: string,
  game: ReferenceGame
): { acquisitions: AcquisitionEntry[]; heldBy: HeldByEntry[] } {
  const data = getItemLocationData(itemSlug);
  return {
    acquisitions: filterItemAcquisitionsForGame(data, game),
    heldBy: filterHeldByForGame(data, game),
  };
}

export function getItemGameLocationSummary(
  itemSlug: string,
  game: ReferenceGame
): {
  acquisitionCount: number;
  heldByCount: number;
  firstLocation: string | null;
} {
  const { acquisitions, heldBy } = getItemLocationsForGame(itemSlug, game);
  const firstAcquisition = acquisitions.find((entry) => entry.location);
  return {
    acquisitionCount: acquisitions.length,
    heldByCount: heldBy.length,
    firstLocation: firstAcquisition?.location ?? null,
  };
}

interface IndexedLearnset {
  levelUp: Map<string, number[]>;
  tutor: string[];
  egg: string[];
}

const learnsetIndexCache = new Map<string, Map<number, IndexedLearnset>>();

function getLearnsetIndex(versionGroup: string): Map<number, IndexedLearnset> {
  const cached = learnsetIndexCache.get(versionGroup);
  if (cached) return cached;

  const index = new Map<number, IndexedLearnset>();
  const ensure = (pokemonId: number): IndexedLearnset => {
    let entry = index.get(pokemonId);
    if (!entry) {
      entry = { levelUp: new Map(), tutor: [], egg: [] };
      index.set(pokemonId, entry);
    }
    return entry;
  };

  for (const [moveSlug, perVersion] of Object.entries(moveLearnsets)) {
    const entry = perVersion[versionGroup];
    if (!entry) continue;
    for (const [pokemonId, level] of entry.levelUp ?? []) {
      const pokemonEntry = ensure(pokemonId);
      const levels = pokemonEntry.levelUp.get(moveSlug) ?? [];
      if (!levels.includes(level)) levels.push(level);
      pokemonEntry.levelUp.set(moveSlug, levels);
    }
    for (const pokemonId of entry.tutor ?? []) {
      const pokemonEntry = ensure(pokemonId);
      if (!pokemonEntry.tutor.includes(moveSlug)) {
        pokemonEntry.tutor.push(moveSlug);
      }
    }
    for (const pokemonId of entry.egg ?? []) {
      const pokemonEntry = ensure(pokemonId);
      if (!pokemonEntry.egg.includes(moveSlug)) {
        pokemonEntry.egg.push(moveSlug);
      }
    }
  }

  learnsetIndexCache.set(versionGroup, index);
  return index;
}

export function getPokemonLearnset(
  pokemonId: number,
  game: ReferenceGame
): PokemonLearnsetData {
  const versionGroup = game.versionGroup;
  const index = getLearnsetIndex(versionGroup);
  const entry = index.get(pokemonId);

  const levelUp: PokemonLearnsetData['levelUp'] = [];
  for (const [moveSlug, levels] of entry?.levelUp ?? []) {
    const move = movesBySlug.get(moveSlug);
    if (!move) continue;
    const info = entryToMoveInfo(move);
    for (const level of [...levels].sort((a, b) => a - b)) {
      levelUp.push({ ...info, level });
    }
  }
  levelUp.sort(
    (a, b) => a.level - b.level || a.name.localeCompare(b.name, 'es')
  );

  const toSortedMoves = (slugs: string[] | undefined) =>
    (slugs ?? [])
      .map((slug) => movesBySlug.get(slug))
      .filter((move): move is MoveEntry => Boolean(move))
      .map(entryToMoveInfo)
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  const machine = getMachinesForGame(game)
    .filter((machine) => machine.compatible.includes(pokemonId))
    .map((machine) => ({
      ...machineToMoveInfo(machine.move),
      code: machine.code,
      kind: machine.kind,
      machineSlug: machine.slug,
    }));

  return {
    game: {
      slug: game.slug,
      shortTitle: game.shortTitle,
      versionGroup,
    },
    levelUp,
    machine,
    tutor: toSortedMoves(entry?.tutor),
    egg: toSortedMoves(entry?.egg),
  };
}

export function getMoveLearners(
  moveSlug: string,
  game: ReferenceGame
): MoveLearnersData {
  const versionGroup = game.versionGroup;
  const entry = moveLearnsets[moveSlug]?.[versionGroup];

  const levelUp = (entry?.levelUp ?? [])
    .map(([pokemonId, level]) => ({ pokemonId, level }))
    .sort((a, b) => a.pokemonId - b.pokemonId || a.level - b.level);

  const machine = getMachinesForGame(game)
    .filter((candidate) => candidate.move.slug === moveSlug)
    .map((candidate) => ({
      code: candidate.code,
      kind: candidate.kind,
      machineSlug: candidate.slug,
      compatible: candidate.compatible,
    }));

  return {
    game: {
      slug: game.slug,
      shortTitle: game.shortTitle,
      versionGroup,
    },
    levelUp,
    machine,
    tutor: entry?.tutor ?? [],
    egg: entry?.egg ?? [],
  };
}

export function getGamesForMove(moveSlug: string): string[] {
  const move = movesBySlug.get(moveSlug);
  if (!move) return [];
  return MACHINE_GAMES.filter((game) => {
    const learnset = moveLearnsets[moveSlug]?.[game.versionGroup];
    if (
      learnset &&
      ((learnset.levelUp?.length ?? 0) > 0 ||
        (learnset.tutor?.length ?? 0) > 0 ||
        (learnset.egg?.length ?? 0) > 0)
    ) {
      return true;
    }
    return getMachinesForGame(game).some(
      (machine) => machine.move.slug === moveSlug
    );
  }).map((game) => game.slug);
}

export function getLegendsArceusMoveShopMoves(): MoveShopMove[] {
  const versionGroup = 'legends-arceus';
  const results: MoveShopMove[] = [];
  for (const [moveSlug, perVersion] of Object.entries(moveLearnsets)) {
    const compatible = perVersion[versionGroup]?.tutor;
    if (!compatible || compatible.length === 0) continue;
    const move = movesBySlug.get(moveSlug);
    if (!move) continue;
    results.push({
      slug: move.slug,
      name: move.name,
      nameEn: move.nameEn,
      type: move.type,
      damageClass: move.damageClass,
      power: move.power,
      accuracy: move.accuracy,
      pp: move.pp,
      description: move.effect,
      descriptionLanguage: move.effectLanguage,
      compatible: [...compatible].sort((a, b) => a - b),
    });
  }
  return results.sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

export function getMachinesTeachingMove(moveSlug: string): Array<{
  gameSlug: string;
  gameTitle: string;
  code: string;
  kind: 'tm' | 'hm' | 'tr';
  machineSlug: string;
}> {
  const results: Array<{
    gameSlug: string;
    gameTitle: string;
    code: string;
    kind: 'tm' | 'hm' | 'tr';
    machineSlug: string;
  }> = [];
  for (const game of MACHINE_GAMES) {
    if (!game.machineVersionGroup) continue;
    for (const machine of getMachinesForGame(game)) {
      if (machine.move.slug !== moveSlug) continue;
      results.push({
        gameSlug: game.slug,
        gameTitle: game.shortTitle,
        code: machine.code,
        kind: machine.kind,
        machineSlug: machine.slug,
      });
    }
  }
  return results;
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

export function searchPokemonIdsByAbility(query: string): Map<number, number> {
  const normalizedQuery = normalizeSearchText(query);
  const scores = new Map<number, number>();
  if (!normalizedQuery) return scores;

  for (const ability of abilities) {
    let best = Math.max(
      fieldScore(ability.name, normalizedQuery, 100),
      fieldScore(ability.nameEn, normalizedQuery, 90),
      fieldScore(ability.slug, normalizedQuery, 85),
      fieldScore(ability.effect, normalizedQuery, 30)
    );
    if (best <= 0) continue;
    for (const description of ability.descriptions) {
      best = Math.max(best, fieldScore(description.text, normalizedQuery, 20));
    }
    const score = Math.max(10, Math.round(best * 0.85));
    for (const pokemon of ability.pokemon) {
      scores.set(pokemon.id, Math.max(scores.get(pokemon.id) ?? 0, score));
    }
  }
  return scores;
}

export function searchMoves(query: string, limit = 8): SearchMoveResult[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  return moves
    .map((move) => {
      let best = Math.max(
        fieldScore(move.name, normalizedQuery, 100),
        fieldScore(move.nameEn, normalizedQuery, 90),
        fieldScore(move.slug, normalizedQuery, 85),
        fieldScore(move.effect, normalizedQuery, 25)
      );
      for (const description of move.descriptions) {
        best = Math.max(best, fieldScore(description.text, normalizedQuery, 20));
      }
      return { move, score: best };
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.move.name.localeCompare(b.move.name, 'es')
    )
    .slice(0, limit)
    .map(({ move }) => ({
      slug: move.slug,
      name: move.name,
      generation: move.generation,
      type: move.type,
      damageClass: move.damageClass,
      power: move.power,
      accuracy: move.accuracy,
      pp: move.pp,
      effect: move.effect,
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
