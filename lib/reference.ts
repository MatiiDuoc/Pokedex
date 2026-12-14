import type {
  AbilityEntry,
  ItemEntry,
  MachineEntry,
  MachineKind,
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
  machine: MachineEntry,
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
