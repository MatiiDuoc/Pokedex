#!/usr/bin/env node
/**
 * Genera data/reference/items.json con objetos, categorías, efectos,
 * disponibilidad por generación/versión y descripciones por juego.
 *
 * Uso: npm run data:items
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

const CATEGORY_LABELS_ES = {
  'stat-boosts': 'Mejora de estadísticas',
  'effort-drop': 'Reducción de esfuerzo',
  medicine: 'Medicina',
  other: 'Otros',
  'in-a-pinch': 'Uso en apuros',
  'picky-healing': 'Curación exigente',
  'type-protection': 'Protección de tipos',
  'baking-only': 'Solo repostería',
  collectibles: 'Coleccionables',
  evolution: 'Evolución',
  spelunking: 'Exploración',
  'held-items': 'Objetos para llevar',
  choice: 'Elección',
  'effort-training': 'Entrenamiento de esfuerzo',
  'bad-held-items': 'Objetos para llevar perjudiciales',
  training: 'Entrenamiento',
  plates: 'Tablillas',
  'species-specific': 'Específicos de especie',
  'type-enhancement': 'Potenciadores de tipo',
  'event-items': 'Objetos de evento',
  gameplay: 'Juego',
  'plot-advancement': 'Avance de la trama',
  unused: 'Sin uso',
  loot: 'Botín',
  'all-mail': 'Correo',
  vitamins: 'Vitaminas',
  healing: 'Curación',
  'pp-recovery': 'Recuperación de PP',
  revival: 'Reanimación',
  'status-cures': 'Curación de estados',
  mulch: 'Mantillo',
  'special-balls': 'Poké Balls especiales',
  'standard-balls': 'Poké Balls',
  'dex-completion': 'Completar la Pokédex',
  scarves: 'Pañuelos',
  'all-machines': 'MT y MO',
  flutes: 'Flautas',
  'apricorn-balls': 'Poké Balls de Bonguri',
  'apricorn-box': 'Caja Bonguri',
  'data-cards': 'Tarjetas de datos',
  jewels: 'Joyas',
  'miracle-shooter': 'Miracle Shooter',
  'mega-stones': 'Piedras Mega',
  memories: 'Discos',
  'z-crystals': 'Cristales Z',
  'species-candies': 'Caramelos de especie',
  'catching-bonus': 'Bonus de captura',
  'dynamax-crystals': 'Cristales Dinamax',
  'nature-mints': 'Mentas de naturaleza',
  'curry-ingredients': 'Ingredientes de curry',
  'tera-shard': 'Fragmentos Tera',
  'sandwich-ingredients': 'Ingredientes de sándwich',
  'tm-materials': 'Materiales para MT',
  picnic: 'Pícnic',
};

const POCKET_LABELS_ES = {
  1: 'Objetos',
  2: 'Medicina',
  3: 'Poké Balls',
  4: 'MT y MO',
  5: 'Bayas',
  6: 'Correo',
  7: 'Combate',
  8: 'Objetos clave',
};

const EXCLUDED_CATEGORIES = new Set([
  'all-machines',
  'unused',
  // Categoría interna de PokeAPI con 300 entradas de prueba (★And15, [VAR]...).
  'dynamax-crystals',
]);

const [
  items,
  itemNames,
  itemFlavor,
  itemProse,
  itemCategories,
  itemGameIndices,
  versionGroups,
] = await Promise.all([
  fetchCsv('items'),
  fetchCsv('item_names'),
  fetchCsv('item_flavor_text'),
  fetchCsv('item_prose'),
  fetchCsv('item_categories'),
  fetchCsv('item_game_indices'),
  fetchCsv('version_groups'),
]);

const orderedVersionGroups = [...versionGroups].sort(
  (a, b) => Number(a.order) - Number(b.order)
);
const versionGroupIdentifier = new Map(
  versionGroups.map((row) => [row.id, row.identifier])
);
const versionGroupOrder = new Map(
  versionGroups.map((row) => [row.identifier, Number(row.order)])
);

const categoryById = new Map(itemCategories.map((row) => [row.id, row]));

const spanishNames = new Map(
  itemNames
    .filter((row) => row.local_language_id === SPANISH_LANGUAGE_ID)
    .map((row) => [row.item_id, cleanText(row.name)])
);
const englishNames = new Map(
  itemNames
    .filter((row) => row.local_language_id === ENGLISH_LANGUAGE_ID)
    .map((row) => [row.item_id, cleanText(row.name)])
);

const proseByItem = new Map();
for (const row of itemProse) {
  if (row.local_language_id !== ENGLISH_LANGUAGE_ID) continue;
  const shortEffect = cleanText(row.short_effect);
  if (!shortEffect) continue;
  proseByItem.set(row.item_id, {
    shortEffect,
    effect: cleanText(row.effect),
  });
}

const flavorByItem = new Map();
for (const row of itemFlavor) {
  if (
    row.language_id !== SPANISH_LANGUAGE_ID &&
    row.language_id !== ENGLISH_LANGUAGE_ID
  ) {
    continue;
  }
  const text = cleanText(row.flavor_text);
  if (!text || text === 'N/A') continue;
  const language = row.language_id === SPANISH_LANGUAGE_ID ? 'es' : 'en';

  if (!flavorByItem.has(row.item_id)) {
    flavorByItem.set(row.item_id, new Map());
  }
  const perVersionGroup = flavorByItem.get(row.item_id);
  if (!perVersionGroup.has(row.version_group_id)) {
    perVersionGroup.set(row.version_group_id, new Map());
  }
  perVersionGroup.get(row.version_group_id).set(language, text);
}

const generationsByItem = new Map();
for (const row of itemGameIndices) {
  const generation = Number.parseInt(row.generation_id, 10);
  if (!Number.isInteger(generation)) continue;
  if (!generationsByItem.has(row.item_id)) {
    generationsByItem.set(row.item_id, new Set());
  }
  generationsByItem.get(row.item_id).add(generation);
}

function buildDescriptions(itemId) {
  const perVersionGroup = flavorByItem.get(itemId);
  if (!perVersionGroup) {
    return {
      descriptions: [],
      versionGroups: [],
      latestSpanish: null,
      latestEnglish: null,
    };
  }

  const entries = [];
  const byKey = new Map();
  const versionGroupsUsed = [];
  const latest = { es: null, en: null };

  for (const group of orderedVersionGroups) {
    const languages = perVersionGroup.get(group.id);
    if (!languages) continue;
    const language = languages.has('es') ? 'es' : 'en';
    const text = languages.get(language);
    if (!text || !versionGroupIdentifier.has(group.id)) continue;

    const identifier = versionGroupIdentifier.get(group.id);
    versionGroupsUsed.push(identifier);
    latest[language] = { text, language };
    const key = `${language}:${text}`;
    const existing = byKey.get(key);
    if (existing) {
      existing.versionGroups.push(identifier);
    } else {
      const entry = {
        text,
        language,
        versionGroups: [identifier],
      };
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
    versionGroups: versionGroupsUsed,
    latestSpanish: latest.es,
    latestEnglish: latest.en,
  };
}

const itemCompletenessScore = (item) =>
  (item.effect ? 10 : 0) +
  item.descriptions.length * 3 +
  item.versionGroups.length +
  (item.name !== item.nameEn ? 1 : 0);

const generatedItems = items
  .filter((row) => {
    const category = categoryById.get(row.category_id)?.identifier;
    return category && !EXCLUDED_CATEGORIES.has(category);
  })
  .map((row) => {
    const category = categoryById.get(row.category_id);
    const categorySlug = category.identifier;
    const {
      descriptions,
      versionGroups: itemVersionGroups,
      latestSpanish,
      latestEnglish,
    } = buildDescriptions(row.id);
    const primary = latestSpanish ?? latestEnglish;
    const prose = proseByItem.get(row.id);
    const effect = primary?.text ?? prose?.shortEffect ?? '';
    const effectLanguage = primary?.language ?? 'en';

    return {
      slug: row.identifier,
      name:
        spanishNames.get(row.id) ||
        englishNames.get(row.id) ||
        humanizeIdentifier(row.identifier),
      nameEn: englishNames.get(row.id) || humanizeIdentifier(row.identifier),
      category: categorySlug,
      categoryLabel:
        CATEGORY_LABELS_ES[categorySlug] ?? humanizeIdentifier(categorySlug),
      pocket: category.pocket_id,
      pocketLabel:
        POCKET_LABELS_ES[category.pocket_id] ?? 'Otros',
      cost: toIntOrNull(row.cost),
      flingPower: toIntOrNull(row.fling_power),
      effect,
      effectLanguage,
      descriptions,
      versionGroups: itemVersionGroups,
      generations: [...(generationsByItem.get(row.id) ?? [])].sort(
        (a, b) => a - b
      ),
    };
  });

// Algunos objetos de PokeAPI comparten identificador (por ejemplo, una entrada
// antigua sin datos y la definitiva). Nos quedamos con la más completa.
const itemsBySlug = new Map();
for (const item of generatedItems) {
  const existing = itemsBySlug.get(item.slug);
  if (
    !existing ||
    itemCompletenessScore(item) > itemCompletenessScore(existing)
  ) {
    itemsBySlug.set(item.slug, item);
  }
}
const dedupedItems = [...itemsBySlug.values()].sort((a, b) =>
  a.name.localeCompare(b.name, 'es')
);
const usedCategorySlugs = new Set(dedupedItems.map((item) => item.category));

const categories = itemCategories
  .filter((row) => usedCategorySlugs.has(row.identifier))
  .map((row) => ({
    slug: row.identifier,
    label:
      CATEGORY_LABELS_ES[row.identifier] ?? humanizeIdentifier(row.identifier),
    pocket: row.pocket_id,
    pocketLabel: POCKET_LABELS_ES[row.pocket_id] ?? 'Otros',
  }))
  .sort((a, b) => a.label.localeCompare(b.label, 'es'));

const payload = {
  generatedAt: new Date().toISOString(),
  source: 'PokeAPI CSV (items, item_names, item_flavor_text, item_prose)',
  categories,
  items: dedupedItems,
};

await mkdir(OUT_DIR, { recursive: true });
await writeFile(
  `${OUT_DIR}/items.json`,
  `${JSON.stringify(payload)}\n`,
  'utf8'
);

console.log(
  `Generados ${dedupedItems.length} objetos y ${categories.length} categorías en ${OUT_DIR}/items.json`
);
