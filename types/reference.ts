export type ReferenceLanguage = 'es' | 'en';

export interface AbilityDescription {
  text: string;
  language: ReferenceLanguage;
  versionGroups: string[];
}

export interface AbilityPokemonEntry {
  id: number;
  hidden: boolean;
}

export interface AbilityEntry {
  slug: string;
  name: string;
  nameEn: string;
  generation: number;
  effect: string;
  effectLanguage: ReferenceLanguage;
  descriptions: AbilityDescription[];
  pokemon: AbilityPokemonEntry[];
}

export interface AbilitySummary {
  slug: string;
  name: string;
  nameEn: string;
  generation: number;
  effect: string;
  effectLanguage: ReferenceLanguage;
  pokemonCount: number;
}

export interface AbilitiesData {
  generatedAt: string;
  source: string;
  abilities: AbilityEntry[];
}

export interface ItemCategoryEntry {
  slug: string;
  label: string;
  pocket: string;
  pocketLabel: string;
}

export interface ItemDescriptionEntry {
  text: string;
  language: ReferenceLanguage;
  versionGroups: string[];
}

export interface ItemEntry {
  slug: string;
  name: string;
  nameEn: string;
  category: string;
  categoryLabel: string;
  pocket: string;
  pocketLabel: string;
  cost: number | null;
  flingPower: number | null;
  effect: string;
  effectLanguage: ReferenceLanguage;
  descriptions: ItemDescriptionEntry[];
  versionGroups: string[];
  generations: number[];
}

export interface ItemsData {
  generatedAt: string;
  source: string;
  categories: ItemCategoryEntry[];
  items: ItemEntry[];
}

export type MachineKind = 'tm' | 'hm' | 'tr';

export interface MachineMove {
  slug: string;
  name: string;
  nameEn: string;
  type: string;
  damageClass: 'physical' | 'special' | 'status' | string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  description: string;
  descriptionLanguage: ReferenceLanguage;
}

export interface MachineEntry {
  slug: string;
  code: string;
  kind: MachineKind;
  number: number;
  move: MachineMove;
  compatible: number[];
}

export interface VersionGroupMachines {
  machines: MachineEntry[];
}

export interface MachinesData {
  generatedAt: string;
  source: string;
  versionGroups: Record<string, VersionGroupMachines>;
}

export interface ReferenceGame {
  slug: string;
  title: string;
  shortTitle: string;
  generation: number;
  region: string;
  releaseYear: number;
  versionGroup: string;
  itemVersionGroups: string[];
  machineVersionGroup: string | null;
  isMainSeries: boolean;
}

export interface SearchAbilityResult {
  slug: string;
  name: string;
  nameEn: string;
  generation: number;
  effect: string;
}

export interface SearchItemResult {
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  effect: string;
}

export interface SearchMachineResult {
  gameSlug: string;
  gameTitle: string;
  machineSlug: string;
  code: string;
  kind: MachineKind;
  moveName: string;
  moveType: string;
  moveDescription: string;
}
