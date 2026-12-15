#!/usr/bin/env node
/**
 * Genera:
 *  - data/reference/item-locations.json: ubicaciones de objetos, objetos
 *    llevados por Pokémon salvajes y evoluciones con objeto (PokeDB).
 *  - data/reference/machine-locations.json: dónde se consiguen las MT, MO y
 *    DT de cada juego (Bulbapedia + respaldo de PokeDB).
 *  - data/reference/versions.json: nombres en español de las versiones.
 *
 * Uso: npm run data:locations
 */
import AdmZip from 'adm-zip';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import {
  cleanText,
  fetchCsv,
  humanizeIdentifier,
} from './lib/pokeapi-csv.mjs';

const OUT_DIR = 'data/reference';
const POKEDB_URL =
  'https://cdn.pokedb.org/data_export_all_json_42e690513b0d3b1e';
const BULBAPEDIA_API = 'https://bulbapedia.bulbagarden.net/w/api.php';
const USER_AGENT = 'PokedexGuias/1.0 (+https://pokedex-guias.vercel.app)';

// ---------------------------------------------------------------------------
// Utilidades generales
// ---------------------------------------------------------------------------

function normalize(value) {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function readJson(path) {
  return readFile(path, 'utf8').then((text) => JSON.parse(text));
}

async function downloadPokeDbTables(names) {
  const response = await fetch(POKEDB_URL, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(240_000),
  });
  if (!response.ok) {
    throw new Error(`PokeDB export respondió ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  const zip = new AdmZip(buffer);
  const tables = {};
  for (const name of names) {
    const entry = zip.getEntry(`${name}.json`);
    if (!entry) throw new Error(`No se encontró ${name}.json en PokeDB`);
    const parsed = JSON.parse(zip.readAsText(entry));
    tables[name] = Array.isArray(parsed) ? parsed : Object.values(parsed);
  }
  return tables;
}

async function fetchWikitext(title) {
  const url = `${BULBAPEDIA_API}?action=parse&page=${encodeURIComponent(
    title
  )}&prop=wikitext&format=json`;
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok) {
    throw new Error(`Bulbapedia respondió ${response.status} para ${title}`);
  }
  const data = await response.json();
  const text = data?.parse?.wikitext?.['*'];
  if (!text) throw new Error(`No se pudo leer wikitext de ${title}`);
  return text;
}

// ---------------------------------------------------------------------------
// Limpieza de wikitext de Bulbapedia
// ---------------------------------------------------------------------------

const KANTO_NAMES = {
  'victory-road': 'Calle Victoria',
  'pokémon mansion': 'Mansión Pokémon',
  'pokemon mansion': 'Mansión Pokémon',
  'pokémon tower': 'Torre Pokémon',
  'pokemon tower': 'Torre Pokémon',
  'silph co.': 'Silph S.A.',
  's.s. anne': 'S.S. Anne',
  'pokémon league': 'Liga Pokémon',
  "diglett's cave": 'Cueva Diglett',
  'rock tunnel': 'Túnel Roca',
  'seafoam islands': 'Islas Espuma',
  'power plant': 'Central Energía',
  'safari zone': 'Zona Safari',
  'cerulean cave': 'Cueva Celeste',
  'mt. moon': 'Monte Moon',
  'mt. silver': 'Monte Plateado',
  'indigo plateau': 'Meseta Añil',
};

const SPANISH_SUP_MARKERS = {
  TM: 'DLC Máscara Turquesa',
  ID: 'DLC Disco Índigo',
  IOA: 'DLC Isla Armadura',
  CT: 'DLC Corona Nevada',
  BD: 'BD',
  SP: 'PR',
  DP: 'D/P',
  Pt: 'Pt',
  HGSS: 'HG/SS',
  RS: 'R/Z',
  E: 'E',
  FRLG: 'RF/VH',
  BW: 'N/B',
  B2W2: 'N2/B2',
  XY: 'X/Y',
  ORAS: 'RO/ZA',
  SM: 'S/L',
  USUM: 'US/UL',
  LGPE: 'Let\'s Go',
  PLA: 'LPA',
  SV: 'E/P',
  ZA: 'Z-A',
};

function splitPipes(text) {
  const parts = [];
  let current = '';
  let braces = 0;
  let brackets = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '{' && text[index + 1] === '{') {
      braces += 1;
      current += '{{';
      index += 1;
      continue;
    }
    if (char === '}' && text[index + 1] === '}') {
      braces -= 1;
      current += '}}';
      index += 1;
      continue;
    }
    if (char === '[' && text[index + 1] === '[') {
      brackets += 1;
      current += '[[';
      index += 1;
      continue;
    }
    if (char === ']' && text[index + 1] === ']') {
      brackets -= 1;
      current += ']]';
      index += 1;
      continue;
    }
    if (char === '|' && braces === 0 && brackets === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts;
}

const unknownTemplates = new Map();

function resolveTemplate(raw) {
  const parts = splitPipes(raw);
  const name = parts[0].trim().toLowerCase();
  const args = parts.slice(1).map((value) => value.trim());

  if (name === 'rt' || name === 'rtn') {
    return args[0] ? `Ruta ${args[0]}` : 'Ruta';
  }
  if (name === 'ka') {
    const value = args[0] ?? '';
    return KANTO_NAMES[value.toLowerCase()] ?? value;
  }
  if (name === 'kal') {
    return args[0] === 'Victory Road'
      ? 'Calle Victoria (Kalos)'
      : (args[0] ?? '');
  }
  if (name === 'al') {
    if (/trainers'? school/i.test(args[0] ?? '')) {
      return 'Escuela de Entrenadores';
    }
    return args[0] ?? '';
  }
  if (name === 'safari') {
    const region = args[1] ?? 'Kanto';
    return `Zona Safari (${region})`;
  }
  if (name === 'pdollar') return '₽';
  if (name === 'w') return 'Vatios';
  if (name.startsWith('sup')) {
    const marker = args[0] ?? '';
    if (!marker) return '';
    if (name.includes('/') && name.split('/')[1] === '9') {
      return `(${SPANISH_SUP_MARKERS[marker] ?? marker})`;
    }
    return `(${SPANISH_SUP_MARKERS[marker] ?? marker})`;
  }
  if (name === 'p') return args[0] ?? '';
  if (name === 'a') {
    return args[0] === 'Pickup' ? 'Recogida' : (args[0] ?? '');
  }
  if (name === 'pw') return `Pokéwalker: ${args[0] ?? ''}`;
  if (name === 'si') {
    if (args[0] === 'Battle Tower') return 'Torre Batalla';
    if (/trainers'? school/i.test(args[0] ?? '')) {
      return 'Escuela de Entrenadores';
    }
    return args[0] ?? '';
  }
  if (name === 'gdis') {
    if (args[0] === 'Battle Frontier') return 'Frente Batalla';
    return args[0] ?? '';
  }
  if (name === 'dl') {
    const joined = args.join(' ');
    if (/grand underground/i.test(joined) && /merchant/i.test(joined)) {
      return 'Comerciante del Subsuelo';
    }
    if (/grand underground/i.test(joined) && /swampy cave/i.test(joined)) {
      return 'Cueva Pantanosa (Subsuelo)';
    }
    return args.filter(Boolean).slice(-1)[0] ?? '';
  }
  if (name === 'obp') return args[0] ?? '';
  if (name === 'tt') return args[0] ?? '';
  if (name === 'color2') {
    const label = args.filter(Boolean).slice(-1)[0] ?? '';
    if (label === 'League Point') return 'LP';
    if (label === 'TM Material') return 'Materiales MT';
    return label;
  }
  if (name === 'n') return args[0] ?? '';
  if (name === 'm') return args[0] ?? '';
  if (name === 'bp') return 'PB';

  const key = name.replace(/\/\d+$/, '');
  if (!unknownTemplates.has(key)) {
    unknownTemplates.set(key, { name, sample: raw.slice(0, 120), count: 0 });
  }
  unknownTemplates.get(key).count += 1;

  return args.filter(Boolean).slice(0, 1)[0] ?? '';
}

function cleanWikiMarkup(input) {
  if (!input) return '';
  let text = input;

  text = text.replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '');
  text = text.replace(/<ref[^>]*\/>/gi, '');
  text = text.replace(/<!--[\s\S]*?-->/g, '');

  // Plantillas innermost primero.
  let previous;
  let guard = 0;
  do {
    previous = text;
    text = text.replace(/\{\{([^{}]*)\}\}/g, (_, inner) =>
      resolveTemplate(inner)
    );
    guard += 1;
  } while (text !== previous && guard < 30);

  text = text.replace(/\[\[File:[^\]]*\]\]/gi, '');
  text = text.replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1');

  text = text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&mdash;|&#8212;/gi, '—')
    .replace(/&ndash;|&#8211;/gi, '–')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&times;/gi, '×')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&minus;/gi, '-')
    .replace(/<[^>]+>/g, '');

  return text
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line && line !== 'N/A' && line !== '—' && line !== '-')
    .join('\n');
}

function extractTemplateFromLine(line, startIndex) {
  let depth = 0;
  for (let index = startIndex; index < line.length - 1; index += 1) {
    if (line[index] === '{' && line[index + 1] === '{') {
      depth += 1;
      index += 1;
    } else if (line[index] === '}' && line[index + 1] === '}') {
      depth -= 1;
      index += 1;
      if (depth === 0) {
        return line.slice(startIndex + 2, index - 1);
      }
    }
  }
  return null;
}

function parseTemplates(wt) {
  const result = [];
  let topSection = '';
  let currentSection = '';
  for (const line of wt.split('\n')) {
    const trimmed = line.trim();
    if (/^=+/.test(trimmed)) {
      if (/^==[^=]/.test(trimmed)) topSection = trimmed;
      currentSection = trimmed;
      continue;
    }
    const match = trimmed.match(/\{\{(tmlist\/[a-z0-9]+|hmlist\/[a-z0-9]+|trlist\/[a-z0-9]+)/i);
    if (!match || match.index === undefined) continue;
    const inner = extractTemplateFromLine(trimmed, match.index);
    if (!inner) continue;
    const parts = splitPipes(inner);
    result.push({
      section: `${topSection} ${currentSection}`,
      template: parts[0].trim().toLowerCase(),
      args: parts,
    });
  }
  return result;
}

function translateLocationPhrase(line) {
  return line
    .replace(/^Prize for defeating (.+)$/i, 'Premio por derrotar a $1')
    .replace(/\bPrize for defeating\b/gi, 'Premio por derrotar a')
    .replace(/^Clear (.+)$/i, 'Completa $1')
    .replace(/^Talk to (.+)$/i, 'Habla con $1')
    .replace(/\bArea (\d+)\b/g, 'Área $1')
    .replace(/\bRound (\d+)\b/g, 'Ronda $1')
    .replace(/\(Purchase\)/g, '(Compra)')
    .replace(/\bfrom (.+)$/i, 'de $1');
}

function cleanLocationLines(cell) {
  return cleanWikiMarkup(cell)
    .split('\n')
    .map((line) => line.replace(/^[,;·\s]+|[,;·\s]+$/g, '').trim())
    .map(translateLocationPhrase)
    .filter(Boolean);
}

// ---------------------------------------------------------------------------
// Parseo de ubicaciones de MT/MO/DT en Bulbapedia
// ---------------------------------------------------------------------------

const MACHINE_PAGES = [
  {
    title: 'List of TM and HM locations in Generation I',
    handle: ({ template, args }) => {
      if (!template.endsWith('/loc1')) return [];
      return [
        {
          versionGroups: ['red-blue', 'yellow'],
          locations: cleanLocationLines(args[4] ?? ''),
          price: cleanWikiMarkup(args[5] ?? '') || undefined,
        },
      ];
    },
  },
  {
    title: 'List of TM and HM locations in Generation II',
    handle: ({ template, args }) => {
      if (!template.endsWith('/loc2')) return [];
      return [
        {
          versionGroups: ['gold-silver', 'crystal'],
          locations: cleanLocationLines(args[4] ?? ''),
          price: cleanWikiMarkup(args[5] ?? '') || undefined,
        },
      ];
    },
  },
  {
    title: 'List of TM and HM locations in Generation III',
    handle: ({ template, args, section }) => {
      if (!template.endsWith('/loc3')) return [];
      if (/Orre/i.test(section)) {
        return [
          {
            versionGroups: ['colosseum'],
            locations: cleanLocationLines(args[4] ?? ''),
          },
          {
            versionGroups: ['xd'],
            locations: cleanLocationLines(args[5] ?? ''),
          },
        ];
      }
      return [
        {
          versionGroups: ['ruby-sapphire', 'emerald'],
          locations: cleanLocationLines(args[4] ?? ''),
          price: cleanWikiMarkup(args[6] ?? '') || undefined,
        },
        {
          versionGroups: ['firered-leafgreen'],
          locations: cleanLocationLines(args[5] ?? ''),
          price: cleanWikiMarkup(args[7] ?? args[6] ?? '') || undefined,
        },
      ];
    },
  },
  {
    title: 'List of TM and HM locations in Generation IV',
    handle: ({ template, args, section }) => {
      if (!template.endsWith('/loc4')) return [];
      if (/Pokétopia/i.test(section)) return [];
      if (template.startsWith('hmlist')) {
        const sinnohDp = cleanLocationLines(args[4] ?? '');
        const sinnohPt = cleanLocationLines(args[5] ?? '');
        return [
          {
            versionGroups: ['diamond-pearl'],
            locations: sinnohDp,
          },
          {
            versionGroups: ['platinum'],
            locations: sinnohPt.length > 0 ? sinnohPt : sinnohDp,
          },
          {
            versionGroups: ['heartgold-soulsilver'],
            locations: cleanLocationLines(args[6] ?? ''),
          },
        ];
      }
      return [
        {
          versionGroups: ['diamond-pearl', 'platinum'],
          locations: cleanLocationLines(args[4] ?? ''),
          price: cleanWikiMarkup(args[6] ?? '') || undefined,
        },
        {
          versionGroups: ['heartgold-soulsilver'],
          locations: cleanLocationLines(args[5] ?? ''),
          price: cleanWikiMarkup(args[7] ?? args[6] ?? '') || undefined,
        },
      ];
    },
  },
  {
    title: 'List of TM and HM locations in Generation V',
    handle: ({ template, args }) => {
      if (!template.endsWith('/loc5')) return [];
      const isHm = template.startsWith('hmlist');
      const bw = cleanLocationLines(args[4] ?? '');
      const b2w2 = cleanLocationLines(args[5] ?? '');
      return [
        {
          versionGroups: ['black-white'],
          locations: bw,
          price: isHm ? undefined : cleanWikiMarkup(args[6] ?? '') || undefined,
        },
        {
          versionGroups: ['black-2-white-2'],
          locations: b2w2.length > 0 ? b2w2 : bw,
          price: isHm
            ? undefined
            : cleanWikiMarkup(args[7] ?? args[6] ?? '') || undefined,
        },
      ];
    },
  },
  {
    title: 'List of TM and HM locations in Generation VI',
    handle: ({ template, args }) => {
      if (!template.endsWith('/loc6')) return [];
      const isHm = template.startsWith('hmlist');
      return [
        {
          versionGroups: ['x-y'],
          locations: cleanLocationLines(args[4] ?? ''),
          price: isHm ? undefined : cleanWikiMarkup(args[6] ?? '') || undefined,
        },
        {
          versionGroups: ['omega-ruby-alpha-sapphire'],
          locations: cleanLocationLines(args[5] ?? ''),
          price: isHm
            ? undefined
            : cleanWikiMarkup(args[7] ?? args[6] ?? '') || undefined,
        },
      ];
    },
  },
  {
    title: 'List of TM locations in Generation VII',
    handle: ({ template, args, section }) => {
      if (!template.endsWith('/loc7')) return [];
      if (/Kanto/i.test(section)) {
        return [
          {
            versionGroups: ['lets-go-pikachu-lets-go-eevee'],
            locations: cleanLocationLines(args[4] ?? ''),
            price: cleanWikiMarkup(args[5] ?? '') || undefined,
          },
        ];
      }
      const sm = cleanLocationLines(args[4] ?? '');
      const usum = cleanLocationLines(args[5] ?? '');
      return [
        {
          versionGroups: ['sun-moon'],
          locations: sm,
          price: cleanWikiMarkup(args[6] ?? '') || undefined,
        },
        {
          versionGroups: ['ultra-sun-ultra-moon'],
          locations: usum.length > 0 ? usum : sm,
          price: cleanWikiMarkup(args[7] ?? args[6] ?? '') || undefined,
        },
      ];
    },
  },
  {
    title: 'List of TMs and TRs in Pokémon Sword and Shield',
    handle: ({ template, args }) => {
      if (!template.endsWith('/loc8')) return [];
      const isTr = template.startsWith('trlist');
      const locations = cleanLocationLines(args[8] ?? '');
      return [
        {
          versionGroups: ['sword-shield'],
          locations,
          price: cleanWikiMarkup(args[9] ?? '') || undefined,
          fallbackTr: isTr && locations.length === 0,
        },
      ];
    },
  },
  {
    title: 'List of TMs in Pokémon Brilliant Diamond and Shining Pearl',
    handle: ({ template, args }) => {
      if (!template.endsWith('/loc8')) return [];
      return [
        {
          versionGroups: ['brilliant-diamond-shining-pearl'],
          locations: cleanLocationLines(args[8] ?? ''),
        },
      ];
    },
  },
  {
    title: 'List of TMs in Pokémon Scarlet and Violet',
    handle: ({ template, args }) => {
      if (!template.endsWith('/loc9')) return [];
      return [
        {
          versionGroups: ['scarlet-violet'],
          locations: cleanLocationLines(args[8] ?? ''),
          price: cleanWikiMarkup(args[11] ?? '') || undefined,
          lp: cleanWikiMarkup(args[9] ?? '') || undefined,
          materials: cleanLocationLines(args[10] ?? ''),
        },
      ];
    },
  },
  {
    title: 'List of TMs in Pokémon Legends: Z-A',
    handle: ({ template, args }) => {
      if (!template.endsWith('/locza')) return [];
      return [
        {
          versionGroups: ['legends-za'],
          locations: cleanLocationLines(args[7] ?? ''),
        },
      ];
    },
  },
];

function parseMachineFromTemplate(template, args) {
  const kindPrefix = template.startsWith('hmlist')
    ? 'hm'
    : template.startsWith('trlist')
      ? 'tr'
      : 'tm';
  const number = Number.parseInt(args[1] ?? '', 10);
  if (!Number.isFinite(number)) return null;
  return {
    kind: kindPrefix,
    number,
    moveName: cleanWikiMarkup(args[2] ?? ''),
  };
}

async function generateMachineLocations(machinesData) {
  const lookup = new Map();
  for (const [versionGroup, data] of Object.entries(machinesData.versionGroups)) {
    const map = new Map();
    for (const machine of data.machines) {
      map.set(`${machine.kind}:${machine.number}`, machine);
    }
    lookup.set(versionGroup, map);
  }

  const result = {};
  let totalMatched = 0;
  let totalSkippedMoves = 0;

  const addEntry = (versionGroup, machineSlug, entry) => {
    if (!result[versionGroup]) result[versionGroup] = {};
    if (!result[versionGroup][machineSlug]) {
      result[versionGroup][machineSlug] = {
        locations: [],
        prices: [],
        details: [],
      };
    }
    const target = result[versionGroup][machineSlug];
    for (const location of entry.locations ?? []) {
      if (!target.locations.includes(location)) target.locations.push(location);
    }
    if (entry.price && !target.prices.includes(entry.price)) {
      target.prices.push(entry.price);
    }
    for (const detail of entry.details ?? []) {
      if (!target.details.includes(detail)) target.details.push(detail);
    }
    if (entry.fallbackTr) {
      const fallback = 'Incursiones Max / Vendedor de Vatios';
      if (!target.locations.includes(fallback)) target.locations.push(fallback);
    }
  };

  for (const page of MACHINE_PAGES) {
    let wt;
    try {
      wt = await fetchWikitext(page.title);
    } catch (error) {
      console.warn(`No se pudo descargar ${page.title}:`, error.message);
      continue;
    }
    const templates = parseTemplates(wt);
    for (const parsed of templates) {
      const machineRef = parseMachineFromTemplate(parsed.template, parsed.args);
      if (!machineRef) continue;
      const entries = page.handle(parsed);
      if (entries.length === 0) continue;

      for (const entry of entries) {
        for (const versionGroup of entry.versionGroups) {
          const vgMap = lookup.get(versionGroup);
          if (!vgMap) continue;
          const machine = vgMap.get(
            `${machineRef.kind}:${machineRef.number}`
          );
          if (!machine) continue;

          const moveMatches =
            !machineRef.moveName ||
            normalize(machineRef.moveName) === normalize(machine.move.nameEn);

          if (!moveMatches) {
            // Algunos juegos cambian el movimiento de una MT; si no coincide,
            // preferimos no asignar una ubicación incorrecta.
            totalSkippedMoves += 1;
            continue;
          }

          addEntry(versionGroup, machine.slug, entry);
          totalMatched += 1;
        }
      }
    }
  }

  return { result, totalMatched, totalSkippedMoves };
}

// ---------------------------------------------------------------------------
// Programa principal
// ---------------------------------------------------------------------------

const [
  itemsDataRaw,
  machinesDataRaw,
  pokeDbTables,
  versionsCsv,
  versionGroupsCsv,
  versionNamesEs,
  encounterDir,
] = await Promise.all([
  readJson(`${OUT_DIR}/items.json`),
  readJson(`${OUT_DIR}/machines.json`),
  downloadPokeDbTables([
    'items',
    'item_acquisitions',
    'location_areas',
    'location_names',
    'locations',
    'versions',
    'version_groups',
    'item_evolutions',
    'wild_held_items',
    'pokemon_forms',
  ]),
  fetchCsv('versions'),
  fetchCsv('version_groups'),
  readJson('lib/version-names-es.json'),
  readdir('public/encounters').catch(() => []),
]);

const itemsData = itemsDataRaw;
const machinesData = machinesDataRaw;
const components = pokeDbTables;

const ourItemsBySlug = new Map(itemsData.items.map((item) => [item.slug, item]));
const ourItemsByNormalizedName = new Map();
for (const item of itemsData.items) {
  ourItemsByNormalizedName.set(normalize(item.nameEn || item.name), item.slug);
}

const pdbItemById = new Map(components.items.map((item) => [item.identifier, item]));
const pdbItemNameToSlug = (identifier) => {
  const pdbItem = pdbItemById.get(identifier);
  if (!pdbItem) return null;
  if (ourItemsBySlug.has(identifier)) return identifier;
  return ourItemsByNormalizedName.get(normalize(pdbItem.name)) ?? null;
};

// Versiones de PokeAPI -> nombre español y grupos.
const versionGroupById = new Map(
  versionGroupsCsv.map((row) => [row.id, row.identifier])
);
const versionsPayload = { names: {}, groups: {} };
for (const row of versionsCsv) {
  const group = versionGroupById.get(row.version_group_id);
  if (!group) continue;
  const name =
    versionNamesEs[row.identifier] ??
    humanizeIdentifier(row.identifier.replace(/-/g, ' '));
  versionsPayload.names[row.identifier] = name;
  if (!versionsPayload.groups[group]) versionsPayload.groups[group] = [];
  versionsPayload.groups[group].push({ slug: row.identifier, name });
}
// Nombres que falten de versiones usadas por PokeDB.
for (const version of components.versions) {
  if (!versionsPayload.names[version.identifier]) {
    versionsPayload.names[version.identifier] = humanizeIdentifier(
      version.identifier.replace(/-/g, ' ')
    );
  }
}

// Localización de nombres de zonas.
const pdbLocationNameEs = new Map(
  components.location_names
    .filter((row) => row.language_identifier === 'spanish-spain')
    .map((row) => [row.location_identifier, cleanText(row.name)])
);
const wikiLocationNamesEs = await readJson('lib/location-names-es.json').catch(
  () => ({})
);
const areaById = new Map(
  components.location_areas.map((row) => [row.identifier, row])
);

const AREA_NAME_ES = {
  'ancient-retreat': 'Refugio Antiguo',
  'apple-hills': 'Colinas Manzana',
  'area-zero-underdepths': 'Sima del Área Cero',
  'battle-frontier-hoenn': 'Frente Batalla (Hoenn)',
  'battle-frontier-johto': 'Frente Batalla (Johto)',
  'battle-frontier-sinnoh': 'Frente Batalla (Sinnoh)',
  'battle-park-sinnoh': 'Parque Batalla (Sinnoh)',
  'battle-subway': 'Metro Batalla',
  'battle-tower-galar': 'Torre Batalla (Galar)',
  'battle-tower-hoenn': 'Torre Batalla (Hoenn)',
  'berry-fields-kalos': 'Campos de Bayas (Kalos)',
  'black-city': 'Ciudad Negra',
  'canyon-biome': 'Bioma Cañón',
  'casseroya-lake': 'Lago Casseroya',
  'chargestone-cavern': 'Cueva Electrorroca',
  'coastal-biome': 'Bioma Costero',
  'coastal-plaza': 'Explanada Costera',
  'cobalt-coastlands': 'Costa Cobalto',
  'contest-hall': 'Salón de Concursos',
  'crystal-pool': 'Estanque Cristalino',
  'devon-corporation': 'Corporación Devon',
  'dreaded-den': 'Guarida Temida',
  entralink: 'Entralink',
  'entree-forest': 'Bosque Entrée',
  'festival-plaza': 'Plaza Festival',
  'fight-area': 'Zona de Combate',
  'fighting-dojo': 'Dojo de Lucha',
  'hall-of-origin': 'Sala del Origen',
  'hotel-grand-lake': 'Hotel Gran Lago',
  'hyperspace-zone-4-star': 'Zona Hiperespacial (4★)',
  'hyperspace-zone-5-star': 'Zona Hiperespacial (5★)',
  'dream-world-icy-cave': 'Cueva Helada (Mundo Onírico)',
  'infernal-pass': 'Paso Infernal',
  'join-avenue': 'Avenida Unión',
  'kitakami-hall': 'Sala Kitakami',
  'lacunosa-town': 'Ciudad Lacunosa',
  'lake-valor-hisui': 'Lago Valor (Hisui)',
  'lake-verity-hisui': 'Lago Verdad (Hisui)',
  'lava-dome-sanctum': 'Santuario del Domo de Lava',
  'mistralton-city': 'Ciudad Loza',
  'mossfell-confluence': 'Confluencia Musgosa',
  'mossui-town': 'Villa Musgo',
  'mount-coronet': 'Monte Corona',
  'mt-moon-square': 'Plaza Monte Moon',
  'nature-preserve': 'Reserva Natural',
  'nimbasa-city': 'Ciudad Mayólica',
  'oni-mountain': 'Monte Oni',
  'opelucid-city': 'Ciudad Caem',
  'pal-park': 'Parque Pal',
  'paradise-barrens': 'Páramo Paraíso',
  'pikachu-valley': 'Valle Pikachu',
  'pokeathlon-dome': 'Domo Pokéathlon',
  'pokemon-league-kalos': 'Liga Pokémon (Kalos)',
  'pokemon-league-sinnoh': 'Liga Pokémon (Sinnoh)',
  'pokemon-mansion-kanto': 'Mansión Pokémon (Kanto)',
  'pokemon-mansion-sinnoh': 'Mansión Pokémon (Sinnoh)',
  'pokemon-network-center': 'Centro de Red Pokémon',
  'pokemon-world-tournament': 'Torneo Mundial Pokémon',
  'pokestar-studios': 'Estudios Pokéstar',
  'polar-biome': 'Bioma Polar',
  'professor-oaks-laboratory': 'Laboratorio del Profesor Oak',
  'revelers-road': 'Camino de los Fiesteros',
  'safari-zone-hoenn': 'Zona Safari (Hoenn)',
  'safari-zone-kanto': 'Zona Safari (Kanto)',
  'safari-zone-kanto-area-3': 'Zona Safari (Kanto - Área 3)',
  'savanna-biome': 'Bioma Sabana',
  'schedar-squads-base': 'Base del Escuadrón Schedar',
  'sea-cottage': 'Cabaña del Mar',
  'shady-house': 'Casa Sombría',
  'shopping-mall-nine': 'Centro Comercial Nueve',
  'six-island': 'Isla Sexta',
  'solaceon-ruins-sinnoh': 'Ruinas Sosiego',
  'spacious-cave': 'Cueva Espaciosa',
  'timeless-woods': 'Bosque Intemporal',
  'trick-house': 'Casa Truco',
  'two-island': 'Isla Segunda',
  underground: 'Subsuelo',
  'underground-path-kanto-routes-5-6': 'Paso Subterráneo (Kanto - Rutas 5-6)',
  'underground-path-kanto-routes-7-8': 'Paso Subterráneo (Kanto - Rutas 7-8)',
  'unknown-dungeon-kalos': 'Mazmorra Desconocida (Kalos)',
  'victory-road-kalos': 'Calle Victoria (Kalos)',
  'victory-road-kanto': 'Calle Victoria (Kanto)',
  'victory-road-sinnoh': 'Calle Victoria (Sinnoh)',
  'victory-road-unova-b2w2': 'Calle Victoria (Unova N2/B2)',
  'white-forest': 'Bosque Blanco',
  'wistful-fields': 'Campos Nostálgicos',
};

const REGION_ES = {
  Kanto: 'Kanto',
  Johto: 'Johto',
  Hoenn: 'Hoenn',
  Sinnoh: 'Sinnoh',
  Unova: 'Unova',
  Kalos: 'Kalos',
  Alola: 'Alola',
  Galar: 'Galar',
  Paldea: 'Paldea',
  Hisui: 'Hisui',
};

const AREA_NUMBER_ES = {
  One: 'Uno',
  Two: 'Dos',
  Three: 'Tres',
  Four: 'Cuatro',
  Five: 'Cinco',
  Six: 'Seis',
};

const DIRECTION_ES = {
  North: 'Norte',
  South: 'Sur',
  East: 'Este',
  West: 'Oeste',
};

function translateAreaName(name) {
  if (!name) return '';

  let match = /^(Alola|Kalos|Unova) Route 0?(\d+)$/.exec(name);
  if (match) {
    return `Ruta ${Number.parseInt(match[2], 10)} (${REGION_ES[match[1]]})`;
  }

  match = /^Route 0?(\d+) - (\w+)$/.exec(name);
  if (match) {
    return `Ruta ${Number.parseInt(match[1], 10)} (${
      REGION_ES[match[2]] ?? match[2]
    })`;
  }

  match = /^Route 0?(\d+) \(([^)]+)\)$/.exec(name);
  if (match) {
    const region = match[2]
      .replace('B2W2', 'N2/B2')
      .replace('Kanto', 'Kanto')
      .replace('Sinnoh', 'Sinnoh')
      .replace('Johto', 'Johto')
      .replace('Unova', 'Unova');
    return `Ruta ${Number.parseInt(match[1], 10)} (${region})`;
  }

  match = /^(North|South|East|West) Province(?: \((Area \w+)\)| (Area \w+))$/.exec(
    name
  );
  if (match) {
    const areaKey = (match[2] ?? match[3]).replace('Area ', '');
    return `Provincia ${DIRECTION_ES[match[1]]} (Área ${
      AREA_NUMBER_ES[areaKey] ?? areaKey
    })`;
  }

  match = /^(.+) Biome$/.exec(name);
  if (match) {
    return `Bioma ${match[1]}`;
  }

  match = /^Safari Zone \(([^)]+)\)$/.exec(name);
  if (match) {
    return `Zona Safari (${match[1].replace(/Area (\d+)/g, 'Área $1')})`;
  }

  const prefixMap = [
    ['Victory Road', 'Calle Victoria'],
    ['Pokémon League', 'Liga Pokémon'],
    ['Pokémon Mansion', 'Mansión Pokémon'],
    ['Battle Frontier', 'Frente Batalla'],
    ['Battle Tower', 'Torre Batalla'],
    ['Battle Park', 'Parque Batalla'],
    ['Unknown Dungeon', 'Mazmorra Desconocida'],
  ];
  for (const [english, spanish] of prefixMap) {
    if (name.startsWith(`${english} (`)) {
      return name.replace(english, spanish);
    }
  }

  match = /^Underground Path \(Kanto - Routes (\d+)-(\d+)\)$/.exec(name);
  if (match) {
    return `Paso Subterráneo (Kanto - Rutas ${match[1]}-${match[2]})`;
  }

  return AREA_NAME_ES[name.toLowerCase().replace(/\s+/g, '-')] ?? name;
}

function wikiCandidates(identifier) {
  const candidates = new Set([identifier]);
  const routeMatch = /^(.*route)-0*(\d+)$/.exec(identifier);
  if (routeMatch) candidates.add(`${routeMatch[1]}-${routeMatch[2]}`);

  const routeSuffix = /^route-0*(\d+)-(kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar)$/.exec(
    identifier
  );
  if (routeSuffix) {
    const [, number, region] = routeSuffix;
    candidates.add(`${region}-route-${number}`);
    candidates.add(`${region}-sea-route-${number}`);
    candidates.add(`${region}-sea-route-0${number}`);
  }
  return candidates;
}

function getLocalizedAreaName(areaIdentifier) {
  if (!areaIdentifier) return null;
  const area = areaById.get(areaIdentifier);
  if (!area) {
    return humanizeIdentifier(areaIdentifier.replace(/-/g, ' '));
  }
  const base = area.location_identifier;
  if (pdbLocationNameEs.has(base)) return pdbLocationNameEs.get(base);
  for (const candidate of [
    ...wikiCandidates(base),
    ...wikiCandidates(areaIdentifier),
  ]) {
    if (wikiLocationNamesEs[candidate]) return wikiLocationNamesEs[candidate];
  }
  return translateAreaName(area.name);
}

const pdbVersionToGroup = new Map(
  components.versions.map((row) => [row.identifier, row.version_group_identifier])
);
const pdbVersionGroupAlias = {
  'red-green': 'red-green',
  'the-isle-of-armor': 'the-isle-of-armor',
  'the-crown-tundra': 'the-crown-tundra',
  'the-teal-mask': 'the-teal-mask',
  'the-indigo-disk': 'the-indigo-disk',
};
const canonicalVersionGroup = new Map();
for (const row of components.version_groups) {
  if (row.parent_version_group_identifier) {
    canonicalVersionGroup.set(row.identifier, row.parent_version_group_identifier);
  }
}

function getPdbVersionGroup(versionIdentifier) {
  return (
    pdbVersionToGroup.get(versionIdentifier) ??
    (pdbVersionGroupAlias[versionIdentifier] || versionIdentifier)
  );
}

// ---------------------------------------------------------------------------
// Objetos: adquisiciones desde PokeDB
// ---------------------------------------------------------------------------

const itemData = {};

function ensureItemEntry(slug) {
  if (!itemData[slug]) itemData[slug] = {};
  return itemData[slug];
}

const acquisitionGroups = new Map();

for (const row of components.item_acquisitions) {
  if (/^(tm|hm|tr)\d/i.test(row.item_identifier)) continue;
  const slug = pdbItemNameToSlug(row.item_identifier);
  if (!slug) continue;
  const versionGroup = getPdbVersionGroup(row.version_identifier);
  if (!versionGroup) continue;

  const detail = cleanText(row.location_detail) || null;
  const locationId = row.location_area_identifier || null;
  const location = getLocalizedAreaName(locationId);
  const entry = {
    type: row.item_acquisition_type_identifier,
    subtype: row.item_acquisition_subtype_identifier || undefined,
    locationId: locationId || undefined,
    location: location || undefined,
    detail: detail || undefined,
    hidden: row.is_hidden ? true : undefined,
    repeatable: row.is_repeatable ? true : undefined,
    quantity: row.quantity ?? undefined,
    probability: row.probability ?? undefined,
    cost: row.cost_amount ?? undefined,
    currency: row.pokemon_currency_identifier || undefined,
    badge: row.required_badge || undefined,
    unlock: cleanText(row.unlock_condition) || undefined,
    notes: cleanText(row.notes) || undefined,
  };
  const key = `${slug}\u0000${JSON.stringify(entry)}`;
  if (!acquisitionGroups.has(key)) {
    acquisitionGroups.set(key, {
      slug,
      entry: { ...entry, versionGroups: [versionGroup] },
    });
  } else {
    const group = acquisitionGroups.get(key);
    if (!group.entry.versionGroups.includes(versionGroup)) {
      group.entry.versionGroups.push(versionGroup);
    }
  }
}

for (const { slug, entry } of acquisitionGroups.values()) {
  entry.versionGroups.sort();
  const item = ensureItemEntry(slug);
  if (!item.acquisitions) item.acquisitions = [];
  item.acquisitions.push(entry);
}

for (const item of Object.values(itemData)) {
  if (item.acquisitions) {
    item.acquisitions.sort(
      (a, b) =>
        a.type.localeCompare(b.type, 'es') ||
        (a.location ?? '').localeCompare(b.location ?? '', 'es')
    );
  }
}

// ---------------------------------------------------------------------------
// Objetos llevados por Pokémon salvajes (zonas de encuentro locales)
// ---------------------------------------------------------------------------

const encounterLocations = new Map();
for (const file of encounterDir) {
  if (!file.endsWith('.json') || file === 'index.json') continue;
  try {
    const data = await readJson(`public/encounters/${file}`);
    for (const location of data.locations ?? []) {
      for (const pokemon of location.pokemon ?? []) {
        for (const encounter of pokemon.encounters ?? []) {
          const key = `${encounter.version}|${pokemon.id}`;
          if (!encounterLocations.has(key)) encounterLocations.set(key, new Set());
          encounterLocations.get(key).add(location.name);
        }
      }
    }
  } catch {
    // Ignoramos archivos de encuentros corruptos o incompletos.
  }
}

const formByIdentifier = new Map(
  components.pokemon_forms.map((form) => [form.identifier, form])
);
const heldGroups = new Map();

for (const row of components.wild_held_items) {
  const slug = pdbItemNameToSlug(row.item_identifier);
  if (!slug) continue;
  const form = formByIdentifier.get(row.pokemon_form_identifier);
  if (!form || form.ndex_id < 1 || form.ndex_id > 1025) continue;
  const versionGroup = getPdbVersionGroup(row.version_identifier);
  const key = `${slug}\u0000${form.ndex_id}\u0000${row.rarity}`;
  if (!heldGroups.has(key)) {
    heldGroups.set(key, {
      slug,
      pokemonId: form.ndex_id,
      rarity: row.rarity,
      versionGroups: new Set(),
      versions: new Set(),
      locations: new Set(),
    });
  }
  const group = heldGroups.get(key);
  group.versionGroups.add(versionGroup);
  group.versions.add(row.version_identifier);
  const zones = encounterLocations.get(`${row.version_identifier}|${form.ndex_id}`);
  if (zones) for (const zone of zones) group.locations.add(zone);
  const noVersionNote = row.note ? cleanText(row.note) : '';
  if (noVersionNote) group.note = noVersionNote;
}

for (const group of heldGroups.values()) {
  const item = ensureItemEntry(group.slug);
  if (!item.heldBy) item.heldBy = [];
  const entry = {
    pokemonId: group.pokemonId,
    rarity: group.rarity,
    versions: [...group.versions].sort(),
    versionGroups: [...group.versionGroups].sort(),
  };
  if (group.locations.size > 0) {
    entry.locations = [...group.locations].sort((a, b) =>
      a.localeCompare(b, 'es')
    );
  }
  if (group.note) entry.note = group.note;
  item.heldBy.push(entry);
}

for (const item of Object.values(itemData)) {
  if (item.heldBy) {
    item.heldBy.sort(
      (a, b) => a.pokemonId - b.pokemonId || b.rarity - a.rarity
    );
  }
}

// ---------------------------------------------------------------------------
// Evoluciones con objeto (PokeDB)
// ---------------------------------------------------------------------------

const evolutionGroups = new Map();

for (const row of components.item_evolutions) {
  const slug = pdbItemNameToSlug(row.item_identifier);
  if (!slug) continue;
  const toForm = formByIdentifier.get(row.evolves_to_pokemon_form_identifier);
  if (!toForm) continue;
  const fromForm = row.evolves_from_pokemon_form_identifier
    ? formByIdentifier.get(row.evolves_from_pokemon_form_identifier)
    : null;
  const kind = !fromForm
    ? 'restore'
    : toForm.is_mega_evolution || /mega/i.test(row.evolves_to_pokemon_form_identifier)
      ? 'mega'
      : 'evolution';
  const key = `${slug}\u0000${fromForm?.ndex_id ?? 0}\u0000${toForm.ndex_id}\u0000${kind}`;
  if (!evolutionGroups.has(key)) {
    evolutionGroups.set(key, {
      slug,
      fromId: fromForm?.ndex_id ?? null,
      toId: toForm.ndex_id,
      kind,
      toForm: toForm.identifier,
    });
  }
}

for (const entry of evolutionGroups.values()) {
  const item = ensureItemEntry(entry.slug);
  if (!item.evolutions) item.evolutions = [];
  const evo = { toId: entry.toId, kind: entry.kind };
  if (entry.fromId !== null) evo.fromId = entry.fromId;
  if (entry.toForm) evo.toForm = entry.toForm;
  item.evolutions.push(evo);
}

for (const item of Object.values(itemData)) {
  if (item.evolutions) {
    item.evolutions.sort(
      (a, b) =>
        (a.fromId ?? 0) - (b.fromId ?? 0) || a.toId - b.toId
    );
  }
}

// ---------------------------------------------------------------------------
// MT/MO/DT: ubicaciones
// ---------------------------------------------------------------------------

const {
  result: machineLocations,
  totalMatched,
  totalSkippedMoves,
} = await generateMachineLocations(machinesData);

// Respaldo con PokeDB para máquinas sin ubicación en Bulbapedia.
const machineAcquisitionFallback = new Map();
for (const row of components.item_acquisitions) {
  const match = row.item_identifier.match(/^(tm|tr|hm)0*(\d+)$/i);
  if (!match) continue;
  const kind = match[1].toLowerCase();
  const number = Number.parseInt(match[2], 10);
  const rawVersionGroup = getPdbVersionGroup(row.version_identifier);
  const versionGroup =
    canonicalVersionGroup.get(rawVersionGroup) ?? rawVersionGroup;
  const machine = machinesData.versionGroups[versionGroup]?.machines.find(
    (entry) => entry.kind === kind && entry.number === number
  );
  if (!machine) continue;
  const location = getLocalizedAreaName(row.location_area_identifier);
  const detail = cleanText(row.location_detail);
  const text = [location, detail].filter(Boolean).join(' — ');
  const key = `${versionGroup}\u0000${machine.slug}`;
  if (!machineAcquisitionFallback.has(key)) {
    machineAcquisitionFallback.set(key, {
      versionGroup,
      slug: machine.slug,
      locations: new Set(),
      prices: new Set(),
      details: new Set(),
    });
  }
  const target = machineAcquisitionFallback.get(key);
  if (text) target.locations.add(text);
  if (row.cost_amount && row.pokemon_currency_identifier) {
    target.prices.add(
      `${row.cost_amount} ${row.pokemon_currency_identifier}`
    );
  }
}

for (const fallback of machineAcquisitionFallback.values()) {
  if (!machineLocations[fallback.versionGroup]) {
    machineLocations[fallback.versionGroup] = {};
  }
  const existing = machineLocations[fallback.versionGroup][fallback.slug];
  if (!existing) {
    machineLocations[fallback.versionGroup][fallback.slug] = {
      locations: [...fallback.locations],
      prices: [...fallback.prices],
    };
  } else if (
    existing.locations.length === 0 &&
    fallback.locations.size > 0
  ) {
    existing.locations = [...fallback.locations];
    existing.prices = [...fallback.prices];
  }
}

// Limpieza final de structure de máquinas.
const cleanMachineLocations = {};
for (const [versionGroup, map] of Object.entries(machineLocations)) {
  cleanMachineLocations[versionGroup] = {};
  for (const [slug, entry] of Object.entries(map)) {
    const cleaned = {
      locations: entry.locations,
    };
    if (entry.prices?.length > 0) cleaned.prices = entry.prices;
    if (entry.details?.length > 0) cleaned.details = entry.details;
    cleanMachineLocations[versionGroup][slug] = cleaned;
  }
}

// ---------------------------------------------------------------------------
// Escritura
// ---------------------------------------------------------------------------

await mkdir(OUT_DIR, { recursive: true });

await writeFile(
  `${OUT_DIR}/item-locations.json`,
  `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    source:
      'PokeDB data export (item_acquisitions, wild_held_items, item_evolutions) + PokeAPI encounters',
    items: itemData,
  })}\n`,
  'utf8'
);

await writeFile(
  `${OUT_DIR}/machine-locations.json`,
  `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    source:
      'Bulbapedia TM/HM/TR location lists (CC BY-NC-SA 2.5) + PokeDB fallback',
    versionGroups: cleanMachineLocations,
  })}\n`,
  'utf8'
);

await writeFile(
  `${OUT_DIR}/versions.json`,
  `${JSON.stringify(versionsPayload)}\n`,
  'utf8'
);

console.log(
  `Generadas ubicaciones de ${Object.keys(itemData).length} objetos en ${OUT_DIR}/item-locations.json`
);
console.log(
  `Generadas ubicaciones de ${totalMatched} máquinas (${totalSkippedMoves} filas omitidas por movimiento distinto) en ${OUT_DIR}/machine-locations.json`
);
console.log(
  `Generados ${Object.keys(versionsPayload.names).length} nombres de versiones en ${OUT_DIR}/versions.json`
);

if (unknownTemplates.size > 0) {
  console.log('Plantillas de Bulbapedia sin traducir:');
  for (const info of [...unknownTemplates.values()].slice(0, 20)) {
    console.log(` - ${info.name} (${info.count}): ${info.sample}`);
  }
}
