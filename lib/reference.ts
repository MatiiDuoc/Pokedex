import type {
  AbilityEntry,
  AcquisitionEntry,
  HeldByEntry,
  ItemEntry,
  ItemLocationData,
  MachineEntry,
  MachineKind,
  MoveEntry,
  ReferenceGame,
} from '@/types/reference';

export const MACHINE_KIND_LABELS: Record<MachineKind, string> = {
  tm: 'MT',
  hm: 'MO',
  tr: 'DT',
};

export const MACHINE_KIND_DESCRIPTIONS: Record<MachineKind, string> = {
  tm: 'Máquina Técnica: se puede usar todas las veces que se quiera.',
  hm: 'Máquina Oculta: suele usarse fuera de combate y no se puede olvidar.',
  tr: 'Disco Técnico: enseña el movimiento una sola vez.',
};

export const DAMAGE_CLASS_LABELS: Record<string, string> = {
  physical: 'Físico',
  special: 'Especial',
  status: 'Estado',
};

export const ACQUISITION_TYPE_LABELS: Record<string, string> = {
  achievement: 'Logro',
  auction: 'Subasta',
  'bargain-shop': 'Tienda de gangas',
  'berry-tree': 'Árbol de bayas',
  choice: 'Elección',
  contest: 'Concurso',
  crafting: 'Fabricación',
  dream: 'Mundo Onírico',
  dropped: 'Objeto caído',
  event: 'Evento',
  exchange: 'Canje',
  'field-move': 'Movimiento de campo',
  grotto: 'Gruta',
  harvest: 'Cosecha',
  'hm-tm-reward': 'Recompensa de MO/MT',
  'item-printer': 'Impresora de objetos',
  lottery: 'Lotería',
  'max-lair': 'Guarida Max',
  mining: 'Minería',
  mom: 'Mamá',
  'npc-defeat': 'Derrotar a un entrenador',
  'npc-gift': 'Regalo de un PNJ',
  overworld: 'En el mundo',
  pickup: 'Recogida',
  pokewalker: 'Pokéwalker',
  quest: 'Misión',
  raid: 'Incursión',
  request: 'Encargo',
  shop: 'Tienda',
  'starting-item': 'Objeto inicial',
  story: 'Historia',
  'tera-raid': 'Tera Incursión',
  tournament: 'Torneo',
  trade: 'Intercambio',
  'trainer-reward': 'Recompensa de entrenador',
  transfer: 'Transferencia',
  'vending-machine': 'Máquina expendedora',
  'walking-pokemon': 'Pokémon acompañante',
  'wild-pokemon': 'Pokémon salvaje',
};

export const ACQUISITION_SUBTYPE_LABELS: Record<string, string> = {
  apricorn: 'Bonguri',
  bag: 'Mochila',
  'ball-guy': 'Hombre Bola',
  'bargain-shop': 'Tienda de gangas',
  coins: 'Monedas',
  craftworks: 'Artesanía',
  'cram-o-matic': 'Cram-o-mático',
  'department-store': 'Centro comercial',
  'dust-cloud': 'Nube de polvo',
  'dynite-ore': 'Menas Dinamax',
  'dynite-ore-trader': 'Canje de menas Dinamax',
  'game-corner': 'Casino',
  'gym-leader': 'Líder de gimnasio',
  held: 'Objeto equipado',
  hidden: 'Oculto',
  'item-printer': 'Impresora de objetos',
  'max-raid': 'Incursión Max',
  pc: 'PC',
  'poke-mart': 'Poké Mart',
  'pokeathlon-points': 'Puntos Pokéathlon',
  recipe: 'Receta',
  recurring: 'Recurrente',
  reward: 'Recompensa',
  'rock-smash': 'Demolición',
  sparkling: 'Destello',
  'specialty-shop': 'Tienda especializada',
  static: 'Fijo',
  'tera-raid-1star': 'Tera Incursión 1★',
  'tera-raid-2star': 'Tera Incursión 2★',
  'tera-raid-3star': 'Tera Incursión 3★',
  'tera-raid-4star': 'Tera Incursión 4★',
  'tera-raid-5star': 'Tera Incursión 5★',
  'tera-raid-6star': 'Tera Incursión 6★',
  'tera-raid-7star': 'Tera Incursión 7★',
  'tm-machine': 'Máquina de MT',
  trade: 'Intercambio',
  trainer: 'Entrenador',
  'vending-machine': 'Máquina expendedora',
  vendor: 'Vendedor',
  visible: 'Visible',
  'watt-trader': 'Vendedor de vatios',
  watts: 'Vatios',
};

export const CURRENCY_LABELS: Record<string, string> = {
  pokedollars: '₽',
  'battle-points': 'PB',
  'dynite-ore': 'Menas Dinamax',
  watts: 'Vatios',
  'colorful-screws': 'Tornillos de color',
  'pokeathlon-points': 'Pts. Pokéathlon',
  'league-points': 'LP',
  coins: 'fichas',
};

export function formatAcquisitionCost(entry: {
  cost?: number;
  currency?: string;
}): string | null {
  if (entry.cost === undefined || entry.cost === null) return null;
  const amount = entry.cost.toLocaleString('es-ES');
  if (!entry.currency) return String(amount);
  const label = CURRENCY_LABELS[entry.currency] ?? entry.currency;
  return entry.currency === 'pokedollars'
    ? `${amount} ₽`
    : `${amount} ${label}`;
}

export function getAcquisitionTypeLabel(type: string): string {
  return ACQUISITION_TYPE_LABELS[type] ?? normalizeSearchText(type);
}

export function getAcquisitionSubtypeLabel(subtype?: string): string | null {
  if (!subtype) return null;
  return ACQUISITION_SUBTYPE_LABELS[subtype] ?? subtype;
}

export function getMoveDescriptionForGame(
  move: MoveEntry,
  game: ReferenceGame
): { text: string; language: 'es' | 'en'; isSpecific: boolean } | null {
  if (game.generation < move.generation) return null;
  const vgs =
    game.itemVersionGroups.length > 0
      ? game.itemVersionGroups
      : [game.versionGroup];
  const match = move.descriptions.find((entry) =>
    entry.versionGroups.some((vg) => vgs.includes(vg))
  );
  if (match) {
    return { text: match.text, language: match.language, isSpecific: true };
  }
  if (move.effect) {
    return {
      text: move.effect,
      language: move.effectLanguage,
      isSpecific: false,
    };
  }
  return null;
}

export function filterItemAcquisitionsForGame(
  data: ItemLocationData | undefined,
  game: ReferenceGame
): AcquisitionEntry[] {
  if (!data?.acquisitions || game.itemVersionGroups.length === 0) return [];
  return data.acquisitions.filter((entry) =>
    entry.versionGroups.some((vg) => game.itemVersionGroups.includes(vg))
  );
}

export function filterHeldByForGame(
  data: ItemLocationData | undefined,
  game: ReferenceGame
): HeldByEntry[] {
  if (!data?.heldBy || game.itemVersionGroups.length === 0) return [];
  return data.heldBy.filter((entry) =>
    entry.versionGroups.some((vg) => game.itemVersionGroups.includes(vg))
  );
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getAbilityDescriptionForGame(
  ability: AbilityEntry,
  game: ReferenceGame
): { text: string; language: 'es' | 'en'; isSpecific: boolean } | null {
  if (game.generation < ability.generation) return null;
  const vgs = game.itemVersionGroups.length > 0
    ? game.itemVersionGroups
    : [game.versionGroup];
  const match = ability.descriptions.find((entry) =>
    entry.versionGroups.some((vg) => vgs.includes(vg))
  );
  if (match) {
    return { text: match.text, language: match.language, isSpecific: true };
  }
  if (ability.effect) {
    return {
      text: ability.effect,
      language: ability.effectLanguage,
      isSpecific: false,
    };
  }
  return null;
}

export function isItemAvailableInGame(
  item: ItemEntry,
  game: ReferenceGame
): boolean {
  if (!game.isMainSeries || game.itemVersionGroups.length === 0) return false;
  if (
    item.versionGroups.some((vg) => game.itemVersionGroups.includes(vg))
  ) {
    return true;
  }
  // Los juegos de Generación I y II no tienen flavor text por versión en
  // PokeAPI; para ellos usamos los índices de generación del objeto.
  if (game.generation <= 2) {
    return item.generations.includes(game.generation);
  }
  return false;
}

export function getItemDescriptionForGame(
  item: ItemEntry,
  game: ReferenceGame
): { text: string; language: 'es' | 'en' } | null {
  if (!isItemAvailableInGame(item, game)) return null;
  const match = item.descriptions.find((entry) =>
    entry.versionGroups.some((vg) => game.itemVersionGroups.includes(vg))
  );
  if (match) return { text: match.text, language: match.language };
  return null;
}

export function getGameNamesForDescription(
  versionGroups: string[],
  games: ReferenceGame[]
): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const game of games) {
    if (
      game.itemVersionGroups.some((vg) => versionGroups.includes(vg)) &&
      !seen.has(game.slug)
    ) {
      seen.add(game.slug);
      labels.push(game.shortTitle);
    }
  }
  return labels;
}

export function machineFieldsMatchQuery(
  machine: Pick<MachineEntry, 'slug' | 'code' | 'number' | 'move'>,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  const haystack = [
    machine.slug,
    machine.code,
    String(machine.number),
    machine.move.slug,
    machine.move.name,
    machine.move.nameEn,
    machine.move.description,
  ];
  return haystack.some((value) =>
    normalizeSearchText(value).includes(normalizedQuery)
  );
}

export function matchesMachineQuery(
  machine: MachineEntry,
  normalizedQuery: string,
  compatibleSearchText: (id: number) => string
): boolean {
  if (!normalizedQuery) return true;
  if (machineFieldsMatchQuery(machine, normalizedQuery)) return true;
  return machine.compatible.some((id) =>
    compatibleSearchText(id).includes(normalizedQuery)
  );
}
