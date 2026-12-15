import { games } from '@/data/games';
import { getVersionGroupInfo } from '@/data/versionGroups';
import type { ReferenceGame } from '@/types/reference';

/**
 * Versiones de PokeAPI que agrupan DLC dentro del mismo juego base.
 * Se usan al consultar objetos y habilidades por juego.
 */
export const ITEM_VERSION_GROUP_FAMILIES: Record<string, string[]> = {
  'red-blue': ['red-blue', 'red-green'],
  'sword-shield': ['sword-shield', 'the-isle-of-armor', 'the-crown-tundra'],
  'scarlet-violet': ['scarlet-violet', 'the-teal-mask', 'the-indigo-disk'],
  'legends-za': ['legends-za', 'mega-dimension'],
};

const SPIN_OFF_VERSION_GROUPS: Record<string, string> = {
  'pokemon-colosseum': 'colosseum',
  'pokemon-xd-gale-of-darkness': 'xd',
};

const EXTRA_VERSION_GROUP_LABELS: Record<string, string> = {
  'the-isle-of-armor': 'Isla Armadura',
  'the-crown-tundra': 'Corona Nevada',
  'the-teal-mask': 'Máscara Turquesa',
  'the-indigo-disk': 'Disco Índigo',
  'mega-dimension': 'Dimensión Mega',
  colosseum: 'Pokémon Colosseum',
  xd: 'Pokémon XD',
  'red-green-japan': 'Rojo/Verde (Japón)',
  'blue-japan': 'Azul (Japón)',
};

const mainGames = games.filter((game) => (game.category ?? 'main') === 'main');

export const MAIN_GAMES: ReferenceGame[] = mainGames
  .map((game): ReferenceGame | null => {
    const info = getVersionGroupInfo(game.slug);
    if (!info) return null;
    const family = ITEM_VERSION_GROUP_FAMILIES[info.versionGroup] ?? [
      info.versionGroup,
    ];
    return {
      slug: game.slug,
      title: game.title,
      shortTitle: game.shortTitle,
      generation: game.generation,
      region: game.region,
      releaseYear: game.releaseYear,
      versionGroup: info.versionGroup,
      itemVersionGroups: family,
      machineVersionGroup: info.versionGroup,
      isMainSeries: true,
    };
  })
  .filter((game): game is ReferenceGame => game !== null)
  .sort((a, b) => a.releaseYear - b.releaseYear || a.title.localeCompare(b.title, 'es'));

const spinOffGames = games.filter(
  (game) => (game.category ?? 'main') === 'spin-off'
);

const cobbleverseGuide = games.find((game) => game.slug === 'cobbleverse');

export const COBBLEVERSE_GAME: ReferenceGame = {
  slug: 'cobbleverse',
  title: cobbleverseGuide?.title ?? 'Cobbleverse',
  shortTitle: cobbleverseGuide?.shortTitle ?? 'Cobbleverse',
  generation: cobbleverseGuide?.generation ?? 9,
  region: cobbleverseGuide?.region ?? 'Minecraft',
  releaseYear: cobbleverseGuide?.releaseYear ?? 2025,
  versionGroup: 'cobbleverse',
  itemVersionGroups: ['cobbleverse'],
  machineVersionGroup: 'cobbleverse',
  isMainSeries: false,
};

export const MACHINE_GAMES: ReferenceGame[] = [
  ...[
    ...MAIN_GAMES,
    ...spinOffGames
      .filter((game) => game.slug in SPIN_OFF_VERSION_GROUPS)
      .map((game): ReferenceGame => {
        const versionGroup = SPIN_OFF_VERSION_GROUPS[game.slug];
        return {
          slug: game.slug,
          title: game.title,
          shortTitle: game.shortTitle,
          generation: game.generation,
          region: game.region,
          releaseYear: game.releaseYear,
          versionGroup,
          itemVersionGroups: [],
          machineVersionGroup: versionGroup,
          isMainSeries: false,
        };
      }),
  ].sort(
    (a, b) => a.releaseYear - b.releaseYear || a.title.localeCompare(b.title, 'es')
  ),
  COBBLEVERSE_GAME,
];

export const ITEM_GAMES: ReferenceGame[] = [...MAIN_GAMES, COBBLEVERSE_GAME];

const itemGamesBySlug = new Map(ITEM_GAMES.map((game) => [game.slug, game]));
const machineGamesBySlug = new Map(
  MACHINE_GAMES.map((game) => [game.slug, game])
);
const gameByVersionGroup = new Map<string, ReferenceGame>();
for (const game of MAIN_GAMES) {
  gameByVersionGroup.set(game.versionGroup, game);
  for (const familyGroup of game.itemVersionGroups) {
    if (!gameByVersionGroup.has(familyGroup)) {
      gameByVersionGroup.set(familyGroup, game);
    }
  }
}
for (const game of MACHINE_GAMES) {
  if (game.machineVersionGroup && !gameByVersionGroup.has(game.machineVersionGroup)) {
    gameByVersionGroup.set(game.machineVersionGroup, game);
  }
}

export function getItemGameBySlug(slug: string): ReferenceGame | undefined {
  return itemGamesBySlug.get(slug);
}

export function getMachineGameBySlug(slug: string): ReferenceGame | undefined {
  return machineGamesBySlug.get(slug);
}

export function getGameByVersionGroup(versionGroup: string): ReferenceGame | undefined {
  return gameByVersionGroup.get(versionGroup);
}

export function getGameByMachineVersionGroup(
  versionGroup: string
): ReferenceGame | undefined {
  return MACHINE_GAMES.find(
    (game) => game.machineVersionGroup === versionGroup
  );
}

export function getVersionGroupLabel(versionGroup: string): string {
  return (
    getGameByVersionGroup(versionGroup)?.shortTitle ??
    EXTRA_VERSION_GROUP_LABELS[versionGroup] ??
    versionGroup
  );
}

export function getMachineGameSlugsForVersionGroup(
  versionGroup: string
): string[] {
  return MACHINE_GAMES.filter(
    (game) => game.machineVersionGroup === versionGroup
  ).map((game) => game.slug);
}

export const ITEM_GAME_OPTIONS = ITEM_GAMES.map((game) => ({
  slug: game.slug,
  label: game.shortTitle,
  generation: game.generation,
}));

export const MACHINE_GAME_OPTIONS = MACHINE_GAMES.map((game) => ({
  slug: game.slug,
  label: game.shortTitle,
  generation: game.generation,
}));
