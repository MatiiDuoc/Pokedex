#!/usr/bin/env node
/**
 * Genera data/reference/abilities.json y data/reference/pokemon-names.json a
 * partir de los CSV oficiales de PokeAPI.
 *
 * Uso: npm run data:abilities
 */
import { mkdir, writeFile } from 'node:fs/promises';
import {
  ENGLISH_LANGUAGE_ID,
  SPANISH_LANGUAGE_ID,
  cleanText,
  fetchCsv,
  humanizeIdentifier,
} from './lib/pokeapi-csv.mjs';

const OUT_DIR = 'data/reference';

const [
  abilities,
  abilityNames,
  abilityFlavor,
  versionGroups,
  pokemonAbilities,
  pokemonSpecies,
  pokemonSpeciesNames,
] = await Promise.all([
  fetchCsv('abilities'),
  fetchCsv('ability_names'),
  fetchCsv('ability_flavor_text'),
  fetchCsv('version_groups'),
  fetchCsv('pokemon_abilities'),
  fetchCsv('pokemon_species'),
  fetchCsv('pokemon_species_names'),
]);

const versionGroupIdentifier = new Map(
  versionGroups.map((row) => [row.id, row.identifier])
);
const versionGroupOrder = new Map(
  versionGroups.map((row) => [row.identifier, Number(row.order)])
);
const orderedVersionGroups = [...versionGroups].sort(
  (a, b) => Number(a.order) - Number(b.order)
);

const spanishNames = new Map(
  abilityNames
    .filter((row) => row.local_language_id === SPANISH_LANGUAGE_ID)
    .map((row) => [row.ability_id, cleanText(row.name)])
);
const englishNames = new Map(
  abilityNames
    .filter((row) => row.local_language_id === ENGLISH_LANGUAGE_ID)
    .map((row) => [row.ability_id, cleanText(row.name)])
);

const flavorByAbility = new Map();
for (const row of abilityFlavor) {
  if (
    row.language_id !== SPANISH_LANGUAGE_ID &&
    row.language_id !== ENGLISH_LANGUAGE_ID
  ) {
    continue;
  }
  const text = cleanText(row.flavor_text);
  if (!text || text === 'N/A') continue;

  const language = row.language_id === SPANISH_LANGUAGE_ID ? 'es' : 'en';
  if (!flavorByAbility.has(row.ability_id)) {
    flavorByAbility.set(row.ability_id, new Map());
  }
  const perVersionGroup = flavorByAbility.get(row.ability_id);
  if (!perVersionGroup.has(row.version_group_id)) {
    perVersionGroup.set(row.version_group_id, new Map());
  }
  perVersionGroup.get(row.version_group_id).set(language, text);
}

const pokemonByAbility = new Map();
for (const row of pokemonAbilities) {
  const pokemonId = Number.parseInt(row.pokemon_id, 10);
  if (!Number.isInteger(pokemonId) || pokemonId < 1 || pokemonId > 1025) {
    continue;
  }
  if (!pokemonByAbility.has(row.ability_id)) {
    pokemonByAbility.set(row.ability_id, new Map());
  }
  const hidden = row.is_hidden === '1';
  const current = pokemonByAbility.get(row.ability_id);
  if (!current.has(pokemonId)) {
    current.set(pokemonId, hidden);
  } else if (!hidden) {
    current.set(pokemonId, false);
  }
}

function buildDescriptions(abilityId) {
  const perVersionGroup = flavorByAbility.get(abilityId);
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

const generatedAbilities = abilities
  .filter((row) => row.is_main_series === '1')
  .sort((a, b) => Number(a.id) - Number(b.id))
  .map((row) => {
    const { descriptions, latestSpanish, latestEnglish } = buildDescriptions(
      row.id
    );
    const primary = latestSpanish ?? latestEnglish;
    const pokemonMap = pokemonByAbility.get(row.id) ?? new Map();
    const pokemon = [...pokemonMap.entries()]
      .sort(([a], [b]) => a - b)
      .map(([id, hidden]) => ({ id, hidden }));

    return {
      slug: row.identifier,
      name:
        spanishNames.get(row.id) ||
        englishNames.get(row.id) ||
        humanizeIdentifier(row.identifier),
      nameEn: englishNames.get(row.id) || humanizeIdentifier(row.identifier),
      generation: Number(row.generation_id),
      effect: primary?.text ?? '',
      effectLanguage: primary?.language ?? 'es',
      descriptions,
      pokemon,
    };
  });

await mkdir(OUT_DIR, { recursive: true });

const abilitiesPayload = {
  generatedAt: new Date().toISOString(),
  source: 'PokeAPI CSV (abilities, ability_names, ability_flavor_text)',
  abilities: generatedAbilities,
};

await writeFile(
  `${OUT_DIR}/abilities.json`,
  `${JSON.stringify(abilitiesPayload)}\n`,
  'utf8'
);

const speciesNames = Array.from({ length: 1025 }, () => null);
for (const row of pokemonSpecies) {
  const id = Number.parseInt(row.id, 10);
  if (Number.isInteger(id) && id >= 1 && id <= 1025 && row.identifier) {
    speciesNames[id - 1] = row.identifier;
  }
}

if (speciesNames.some((name) => !name)) {
  throw new Error('Faltan nombres de especies en pokemon_species.csv');
}

await writeFile(
  `${OUT_DIR}/pokemon-names.json`,
  `${JSON.stringify(speciesNames)}\n`,
  'utf8'
);

const spanishSpeciesNames = new Map(
  pokemonSpeciesNames
    .filter((row) => row.local_language_id === SPANISH_LANGUAGE_ID)
    .map((row) => [row.pokemon_species_id, cleanText(row.name)])
);
const spanishNamesBySlug = {};
for (let id = 1; id <= 1025; id += 1) {
  const slug = speciesNames[id - 1];
  const name = spanishSpeciesNames.get(String(id));
  if (slug && name) spanishNamesBySlug[slug] = name;
}

await writeFile(
  `${OUT_DIR}/pokemon-names-es.json`,
  `${JSON.stringify(spanishNamesBySlug)}\n`,
  'utf8'
);

console.log(
  `Generadas ${generatedAbilities.length} habilidades en ${OUT_DIR}/abilities.json`
);
console.log(
  `Generados 1025 nombres de especies en pokemon-names.json y ${Object.keys(spanishNamesBySlug).length} nombres en español`
);
