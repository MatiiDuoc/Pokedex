#!/usr/bin/env node
/**
 * Genera data/reference/moves.json y data/reference/move-learnsets.json a
 * partir de los CSV oficiales de PokeAPI.
 *
 * Uso: npm run data:reference-moves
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

const [
  moves,
  moveNames,
  moveFlavor,
  types,
  versionGroups,
  pokemonMoves,
  moveMethods,
] = await Promise.all([
  fetchCsv('moves'),
  fetchCsv('move_names'),
  fetchCsv('move_flavor_text'),
  fetchCsv('types'),
  fetchCsv('version_groups'),
  fetchCsv('pokemon_moves'),
  fetchCsv('pokemon_move_methods'),
]);

const orderedVersionGroups = [...versionGroups].sort(
  (a, b) => Number(a.order) - Number(b.order)
);
const versionGroupOrder = new Map(
  versionGroups.map((row) => [row.identifier, Number(row.order)])
);
const versionGroupIdentifier = new Map(
  versionGroups.map((row) => [row.id, row.identifier])
);
const typeById = new Map(types.map((row) => [row.id, row.identifier]));
const methodById = new Map(
  moveMethods.map((row) => [row.id, row.identifier])
);
const moveSlugById = new Map(
  moves.map((row) => [row.id, row.identifier])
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

const flavorByMove = new Map();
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

  if (!flavorByMove.has(row.move_id)) {
    flavorByMove.set(row.move_id, new Map());
  }
  const perVersionGroup = flavorByMove.get(row.move_id);
  if (!perVersionGroup.has(row.version_group_id)) {
    perVersionGroup.set(row.version_group_id, new Map());
  }
  perVersionGroup.get(row.version_group_id).set(language, text);
}

function buildDescriptions(moveId) {
  const perVersionGroup = flavorByMove.get(moveId);
  if (!perVersionGroup) {
    return { descriptions: [], latestSpanish: null, latestEnglish: null };
  }

  const entries = [];
  const byKey = new Map();
  const latest = { es: null, en: null };

  for (const group of orderedVersionGroups) {
    const languages = perVersionGroup.get(group.id);
    if (!languages) continue;
    const language = languages.has('es') ? 'es' : 'en';
    const text = languages.get(language);
    if (!text) continue;
    const identifier = versionGroupIdentifier.get(group.id);
    if (!identifier) continue;

    latest[language] = { text, language };
    const key = `${language}:${text}`;
    const existing = byKey.get(key);
    if (existing) {
      existing.versionGroups.push(identifier);
    } else {
      const entry = { text, language, versionGroups: [identifier] };
      byKey.set(key, entry);
      entries.push(entry);
    }
  }

  entries.sort((a, b) => {
    const maxOrder = (entry) =>
      Math.max(...entry.versionGroups.map((vg) => versionGroupOrder.get(vg) ?? 0));
    return maxOrder(b) - maxOrder(a);
  });

  return {
    descriptions: entries,
    latestSpanish: latest.es,
    latestEnglish: latest.en,
  };
}

const generatedMoves = moves
  .map((row) => {
    const { descriptions, latestSpanish, latestEnglish } = buildDescriptions(
      row.id
    );
    const primary = latestSpanish ?? latestEnglish;
    const slug = row.identifier;
    return {
      slug,
      name:
        moveNamesEs.get(row.id) ||
        moveNamesEn.get(row.id) ||
        humanizeIdentifier(slug),
      nameEn: moveNamesEn.get(row.id) || humanizeIdentifier(slug),
      generation: Number(row.generation_id),
      type: typeById.get(row.type_id) ?? 'normal',
      damageClass: DAMAGE_CLASSES[row.damage_class_id] ?? 'status',
      power: toIntOrNull(row.power),
      accuracy: toIntOrNull(row.accuracy),
      pp: toIntOrNull(row.pp),
      priority: toIntOrNull(row.priority) ?? 0,
      effect: primary?.text ?? '',
      effectLanguage: primary?.language ?? 'es',
      descriptions,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'es'));

// Learnsets por movimiento y versión (sin MT/MO, que ya viven en machines.json).
const learnsets = new Map();

const levelByKey = new Map();
const tutorByKey = new Map();
const eggByKey = new Map();

const addUnique = (map, key, value) => {
  let set = map.get(key);
  if (!set) {
    set = new Set();
    map.set(key, set);
  }
  set.add(value);
};

const addLevel = (key, pokemonId, level) => {
  if (!levelByKey.has(key)) levelByKey.set(key, []);
  levelByKey.get(key).push([pokemonId, level]);
};

for (const row of pokemonMoves) {
  const pokemonId = Number.parseInt(row.pokemon_id, 10);
  if (!Number.isInteger(pokemonId) || pokemonId < 1 || pokemonId > 1025) {
    continue;
  }
  const method = methodById.get(row.pokemon_move_method_id);
  if (!method) continue;
  const moveSlug = moveSlugById.get(row.move_id);
  if (!moveSlug) continue;
  const versionGroup = versionGroupIdentifier.get(row.version_group_id);
  if (!versionGroup) continue;

  const baseKey = `${moveSlug}\u0000${versionGroup}`;
  if (method === 'level-up') {
    const level = Number.parseInt(row.level, 10);
    if (!Number.isFinite(level)) continue;
    addLevel(baseKey, pokemonId, level);
  } else if (method === 'egg') {
    addUnique(eggByKey, baseKey, pokemonId);
  } else if (
    method === 'tutor' ||
    method === 'train' ||
    method === 'reminder'
  ) {
    addUnique(tutorByKey, baseKey, pokemonId);
  }
}

const allKeys = new Set([
  ...levelByKey.keys(),
  ...tutorByKey.keys(),
  ...eggByKey.keys(),
]);

for (const key of allKeys) {
  const [moveSlug, versionGroup] = key.split('\u0000');
  if (!moveSlug || !versionGroup) continue;
  const levels = Array.from(
    new Map(
      (levelByKey.get(key) ?? []).map(([pokemonId, level]) => [
        `${pokemonId}:${level}`,
        [pokemonId, level],
      ])
    ).values()
  ).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const tutor = [...(tutorByKey.get(key) ?? [])].sort((a, b) => a - b);
  const egg = [...(eggByKey.get(key) ?? [])].sort((a, b) => a - b);

  if (levels.length === 0 && tutor.length === 0 && egg.length === 0) {
    continue;
  }

  if (!learnsets.has(moveSlug)) learnsets.set(moveSlug, {});
  const entry = {};
  if (levels.length > 0) entry.levelUp = levels;
  if (tutor.length > 0) entry.tutor = tutor;
  if (egg.length > 0) entry.egg = egg;
  learnsets.get(moveSlug)[versionGroup] = entry;
}

await mkdir(OUT_DIR, { recursive: true });

await writeFile(
  `${OUT_DIR}/moves.json`,
  `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    source: 'PokeAPI CSV (moves, move_names, move_flavor_text)',
    moves: generatedMoves,
  })}\n`,
  'utf8'
);

const learnsetsObject = Object.fromEntries(
  [...learnsets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, value]) => [slug, value])
);

await writeFile(
  `${OUT_DIR}/move-learnsets.json`,
  `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    source: 'PokeAPI CSV (pokemon_moves, move methods)',
    learnsets: learnsetsObject,
  })}\n`,
  'utf8'
);

const totalEntries = Object.values(learnsetsObject).reduce(
  (total, perVersion) => total + Object.keys(perVersion).length,
  0
);
console.log(
  `Generados ${generatedMoves.length} movimientos en ${OUT_DIR}/moves.json`
);
console.log(
  `Generados ${Object.keys(learnsetsObject).length} movimientos con aprendices en ${totalEntries} combinaciones movimiento/versión`
);
