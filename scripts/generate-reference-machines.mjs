#!/usr/bin/env node
/**
 * Genera data/reference/machines.json con las MT, MO y DT de cada versión,
 * el movimiento que enseñan y los Pokémon compatibles.
 *
 * Uso: npm run data:machines
 */
import { mkdir, writeFile } from 'node:fs/promises';
import {
  ENGLISH_LANGUAGE_ID,
  SPANISH_LANGUAGE_ID,
  cleanText,
  fetchCsv,
  humanizeIdentifier,
  toIntOrNull,
} from './lib/pokeapi-csv.mjs';

const OUT_DIR = 'data/reference';

const DAMAGE_CLASSES = {
  1: 'status',
  2: 'physical',
  3: 'special',
};

const MACHINE_KIND_ORDER = { tm: 0, hm: 1, tr: 2 };

const [
  machines,
  pokemonMoves,
  items,
  itemNames,
  moves,
  moveNames,
  moveFlavor,
  types,
  versionGroups,
] = await Promise.all([
  fetchCsv('machines'),
  fetchCsv('pokemon_moves'),
  fetchCsv('items'),
  fetchCsv('item_names'),
  fetchCsv('moves'),
  fetchCsv('move_names'),
  fetchCsv('move_flavor_text'),
  fetchCsv('types'),
  fetchCsv('version_groups'),
]);

const itemById = new Map(items.map((row) => [row.id, row]));
const itemNamesEs = new Map(
  itemNames
    .filter((row) => row.local_language_id === SPANISH_LANGUAGE_ID)
    .map((row) => [row.item_id, cleanText(row.name)])
);
const moveById = new Map(moves.map((row) => [row.id, row]));
const typeById = new Map(types.map((row) => [row.id, row.identifier]));
const versionGroupIdentifier = new Map(
  versionGroups.map((row) => [row.id, row.identifier])
);

const moveNamesEs = new Map(
  moveNames
    .filter((row) => row.local_language_id === SPANISH_LANGUAGE_ID)
    .map((row) => [row.move_id, cleanText(row.name)])
);
const moveNamesEn = new Map(
  moveNames
    .filter((row) => row.local_language_id === ENGLISH_LANGUAGE_ID)
    .map((row) => [row.move_id, cleanText(row.name)])
);

const moveFlavorByMove = new Map();
for (const row of moveFlavor) {
  if (
    row.language_id !== SPANISH_LANGUAGE_ID &&
    row.language_id !== ENGLISH_LANGUAGE_ID
  ) {
    continue;
  }
  const text = cleanText(row.flavor_text);
  if (!text || text === 'N/A') continue;
  const language = row.language_id === SPANISH_LANGUAGE_ID ? 'es' : 'en';

  if (!moveFlavorByMove.has(row.move_id)) {
    moveFlavorByMove.set(row.move_id, new Map());
  }
  const languages = moveFlavorByMove.get(row.move_id);
  if (!languages.has(language)) languages.set(language, new Map());
  const current = languages.get(language).get(row.version_group_id);
  if (current === undefined || Number(row.version_group_id) >= Number(current.vg)) {
    languages.get(language).set(row.version_group_id, {
      vg: row.version_group_id,
      text,
    });
  }
}

function getMoveDescription(moveId) {
  const languages = moveFlavorByMove.get(moveId);
  if (!languages) return { description: '', descriptionLanguage: 'es' };
  for (const language of ['es', 'en']) {
    const entries = languages.get(language);
    if (!entries || entries.size === 0) continue;
    const latest = [...entries.values()].sort(
      (a, b) => Number(a.vg) - Number(b.vg)
    )[entries.size - 1];
    return { description: latest.text, descriptionLanguage: language };
  }
  return { description: '', descriptionLanguage: 'es' };
}

// Compatibilidad: método 4 = machine. Agrupamos por versión + movimiento.
const compatibility = new Map();
for (const row of pokemonMoves) {
  if (row.pokemon_move_method_id !== '4') continue;
  const pokemonId = Number.parseInt(row.pokemon_id, 10);
  if (!Number.isInteger(pokemonId) || pokemonId < 1 || pokemonId > 1025) {
    continue;
  }
  const key = `${row.version_group_id}:${row.move_id}`;
  if (!compatibility.has(key)) compatibility.set(key, new Set());
  compatibility.get(key).add(pokemonId);
}

const moveDetailsCache = new Map();
function getMoveDetails(moveId) {
  if (moveDetailsCache.has(moveId)) return moveDetailsCache.get(moveId);
  const move = moveById.get(moveId);
  if (!move) return null;
  const { description, descriptionLanguage } = getMoveDescription(moveId);
  const detail = {
    slug: move.identifier,
    name: moveNamesEs.get(moveId) || moveNamesEn.get(moveId) || humanizeIdentifier(move.identifier),
    nameEn: moveNamesEn.get(moveId) || humanizeIdentifier(move.identifier),
    type: typeById.get(move.type_id) ?? 'normal',
    damageClass: DAMAGE_CLASSES[move.damage_class_id] ?? 'status',
    power: toIntOrNull(move.power),
    accuracy: toIntOrNull(move.accuracy),
    pp: toIntOrNull(move.pp),
    description,
    descriptionLanguage,
  };
  moveDetailsCache.set(moveId, detail);
  return detail;
}

function buildMachine(row) {
  const item = itemById.get(row.item_id);
  if (!item) return null;
  const kindMatch = item.identifier.match(/^(tm|hm|tr)(\d+)$/);
  if (!kindMatch) return null;
  const kind = kindMatch[1];
  const number = Number.parseInt(kindMatch[2], 10);
  const move = getMoveDetails(row.move_id);
  if (!move) return null;

  const compatible = [
    ...(compatibility.get(`${row.version_group_id}:${row.move_id}`) ?? []),
  ].sort((a, b) => a - b);

  return {
    slug: item.identifier,
    code: itemNamesEs.get(row.item_id) || item.identifier.toUpperCase(),
    kind,
    number,
    move,
    compatible,
  };
}

const versionGroupsPayload = {};

const machinesByVersionGroup = new Map();
for (const row of machines) {
  const vgIdentifier = versionGroupIdentifier.get(row.version_group_id);
  if (!vgIdentifier) continue;
  if (!machinesByVersionGroup.has(vgIdentifier)) {
    machinesByVersionGroup.set(vgIdentifier, []);
  }
  machinesByVersionGroup.get(vgIdentifier).push(row);
}

for (const [vgIdentifier, rows] of machinesByVersionGroup.entries()) {
  const entries = rows
    .map(buildMachine)
    .filter(Boolean)
    .sort(
      (a, b) =>
        MACHINE_KIND_ORDER[a.kind] - MACHINE_KIND_ORDER[b.kind] ||
        a.number - b.number ||
        a.code.localeCompare(b.code, 'es')
    );
  versionGroupsPayload[vgIdentifier] = { machines: entries };
}

const payload = {
  generatedAt: new Date().toISOString(),
  source: 'PokeAPI CSV (machines, pokemon_moves, moves, move_flavor_text)',
  versionGroups: versionGroupsPayload,
};

await mkdir(OUT_DIR, { recursive: true });
await writeFile(
  `${OUT_DIR}/machines.json`,
  `${JSON.stringify(payload)}\n`,
  'utf8'
);

const totalMachines = Object.values(versionGroupsPayload).reduce(
  (total, entry) => total + entry.machines.length,
  0
);
console.log(
  `Generadas ${totalMachines} máquinas en ${Object.keys(versionGroupsPayload).length} versiones (${OUT_DIR}/machines.json)`
);
