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

export interface MoveDescription {
  text: string;
  language: ReferenceLanguage;
  versionGroups: string[];
}

export interface MoveEntry {
  slug: string;
  name: string;
  nameEn: string;
  generation: number;
  type: string;
  damageClass: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  effect: string;
  effectLanguage: ReferenceLanguage;
  descriptions: MoveDescription[];
}

export interface MoveSummary {
  slug: string;
  name: string;
  nameEn: string;
  generation: number;
  type: string;
  damageClass: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  effect: string;
  effectLanguage: ReferenceLanguage;
}

export interface MovesData {
  generatedAt: string;
  source: string;
  moves: MoveEntry[];
}

export interface SearchMoveResult {
  slug: string;
  name: string;
  generation: number;
  type: string;
  damageClass: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  effect: string;
}

export interface LearnsetEntry {
  levelUp?: Array<[number, number]>;
  tutor?: number[];
  egg?: number[];
}

export interface MoveLearnsetsData {
  generatedAt: string;
  source: string;
  learnsets: Record<string, Record<string, LearnsetEntry>>;
}

export interface AcquisitionEntry {
  type: string;
  subtype?: string;
  locationId?: string;
  location?: string;
  detail?: string;
  hidden?: boolean;
  repeatable?: boolean;
  quantity?: number;
  probability?: number;
  cost?: number;
  currency?: string;
  badge?: string;
  unlock?: string;
  notes?: string;
  versionGroups: string[];
}

export interface HeldByEntry {
  pokemonId: number;
  rarity: number;
  versions: string[];
  versionGroups: string[];
  locations?: string[];
  note?: string;
}

export interface ItemEvolutionEntry {
  fromId?: number;
  toId: number;
  kind: 'evolution' | 'mega' | 'restore';
  toForm?: string;
}

export interface ItemLocationData {
  acquisitions?: AcquisitionEntry[];
  heldBy?: HeldByEntry[];
  evolutions?: ItemEvolutionEntry[];
}

export interface ItemLocationsData {
  generatedAt: string;
  source: string;
  items: Record<string, ItemLocationData>;
}

export interface MachineLocationEntry {
  locations: string[];
  prices?: string[];
  details?: string[];
}

export interface MachineLocationsData {
  generatedAt: string;
  source: string;
  versionGroups: Record<string, Record<string, MachineLocationEntry>>;
}

export interface VersionsData {
  names: Record<string, string>;
  groups: Record<string, Array<{ slug: string; name: string }>>;
}

export interface MachineListItem {
  slug: string;
  code: string;
  kind: MachineKind;
  number: number;
  move: MachineMove;
  compatibleCount: number;
  locations: MachineLocationEntry | null;
}

export interface LearnsetMoveInfo {
  slug: string;
  name: string;
  type: string;
  damageClass: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  description: string;
}

export interface PokemonLearnsetData {
  game: {
    slug: string;
    shortTitle: string;
    versionGroup: string;
  };
  levelUp: Array<LearnsetMoveInfo & { level: number }>;
  machine: Array<LearnsetMoveInfo & { code: string; kind: MachineKind; machineSlug: string }>;
  tutor: LearnsetMoveInfo[];
  egg: LearnsetMoveInfo[];
}

export interface MoveLearnersData {
  game: {
    slug: string;
    shortTitle: string;
    versionGroup: string;
  };
  levelUp: Array<{ pokemonId: number; level: number }>;
  machine: Array<{
    code: string;
    kind: MachineKind;
    machineSlug: string;
    compatible: number[];
  }>;
  tutor: number[];
  egg: number[];
}

export interface MoveShopMove {
  slug: string;
  name: string;
  nameEn: string;
  type: string;
  damageClass: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  description: string;
  descriptionLanguage: ReferenceLanguage;
  compatible: number[];
}
