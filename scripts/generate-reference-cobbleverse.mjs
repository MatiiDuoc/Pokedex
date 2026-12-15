#!/usr/bin/env node
/**
 * Genera data/reference/cobbleverse.json a partir del JAR oficial de
 * Cobblemon 1.8.4 (MT, recetas, objetos y drops).
 *
 * Uso: npm run data:reference-cobbleverse
 *
 * Cache opcional:
 *   COBBLEMON_CACHE_DIR=C:\ruta\cache npm run data:reference-cobbleverse
 */
import AdmZip from 'adm-zip';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { humanizeIdentifier } from './lib/pokeapi-csv.mjs';

const FALLBACK_JAR_URL =
  'https://cdn.modrinth.com/data/MdwFAVRL/versions/PdOzYHKU/Cobblemon-fabric-1.8.4%2B1.21.1.jar';
const JAR_NAME = 'Cobblemon-fabric-1.8.4+1.21.1.jar';
const USER_AGENT = 'pokedex-cobbleverse-data/1.0';
const CACHE_DIR =
  process.env.COBBLEMON_CACHE_DIR ?? path.join(tmpdir(), 'opencode', 'cobblemon');
const JAR_PATH = path.join(CACHE_DIR, JAR_NAME);
const OUT_FILE = 'data/reference/cobbleverse.json';

const VANILLA_NAMES_ES = {
  amethyst_shard: 'Fragmento de amatista',
  blaze_powder: 'Polvo de blaze',
  breeze_rod: 'Varilla de brisa',
  brick: 'Ladrillo',
  cobblestone: 'Adoquín',
  diamond: 'Diamante',
  dragon_breath: 'Aliento de dragón',
  ender_pearl: 'Perla de Ender',
  feather: 'Pluma',
  fermented_spider_eye: 'Ojo de araña fermentado',
  fire_charge: 'Carga de fuego',
  glowstone_dust: 'Polvo de piedra luminosa',
  gold_ingot: 'Lingote de oro',
  gunpowder: 'Pólvora',
  iron_helmet: 'Casco de hierro',
  iron_ingot: 'Lingote de hierro',
  iron_shovel: 'Pala de hierro',
  note_block: 'Bloque musical',
  pink_petals: 'Pétalos rosas',
  piston: 'Pistón',
  pointed_dripstone: 'Estalagmita puntiaguda',
  prismarine_shard: 'Fragmento de prismarina',
  saddle: 'Silla de montar',
  shield: 'Escudo',
  slime_ball: 'Bola de slime',
  snowball: 'Bola de nieve',
  spider_eye: 'Ojo de araña',
  string: 'Hilo',
  tnt: 'TNT',
  vine: 'Enredadera',
  wind_charge: 'Carga de viento',
  apple: 'Manzana',
  sugar: 'Azúcar',
  glass_bottle: 'Frasco de cristal',
  bone: 'Hueso',
  chicken: 'Pollo crudo',
  turtle_scute: 'Escama de tortuga',
  melon_seeds: 'Semillas de sandía',
  wheat: 'Trigo',
  hay_block: 'Bloque de heno',
  copper_ingot: 'Lingote de cobre',
  redstone: 'Redstone',
  tinted_glass: 'Cristal tintado',
  amethyst_shard_block: 'Bloque de amatista',
  bucket: 'Cubo',
  water_bucket: 'Cubo de agua',
  lava_bucket: 'Cubo de lava',
  milk_bucket: 'Cubo de leche',
  bowl: 'Cuenco',
  egg: 'Huevo',
  honey_bottle: 'Frasco de miel',
  leather: 'Cuero',
  clay_ball: 'Bola de arcilla',
  paper: 'Papel',
  rabbit_foot: 'Pata de conejo',
  rabbit_hide: 'Piel de conejo',
  rotten_flesh: 'Carne podrida',
  bone_meal: 'Harina de huesos',
  ink_sac: 'Saco de tinta',
  glow_ink_sac: 'Saco de tinta luminosa',
  phantom_membrane: 'Membrana de fantasma',
  pufferfish: 'Pez globo',
  cod: 'Bacalao crudo',
  salmon: 'Salmón crudo',
  tropical_fish: 'Pez tropical',
  kelp: 'Alga',
  seagrass: 'Hierba marina',
  sweet_berries: 'Bayas dulces',
  glow_berries: 'Bayas luminosas',
  torchflower_seeds: 'Semillas de flor antorcha',
  pitcher_pod: 'Vaina de planta jarra',
  spore_blossom: 'Flor de esporas',
  nether_wart: 'Verruga del Nether',
  ghast_tear: 'Lágrima de ghast',
  blaze_rod: 'Varilla de blaze',
  magma_cream: 'Crema de magma',
  prismarine_crystals: 'Cristales de prismarina',
  quartz: 'Cuarzo del Nether',
  echo_shard: 'Fragmento de eco',
  sculk: 'Sculk',
  wool: 'Lana',
  leather_chestplate: 'Peto de cuero',
  leather_boots: 'Botas de cuero',
  armadillo_scute: 'Escama de armadillo',
  iron_nugget: 'Pepita de hierro',
  gold_nugget: 'Pepita de oro',
  redstone_block: 'Bloque de redstone',
  redstone_torch: 'Antorcha de redstone',
  redstone_lamp: 'Lámpara de redstone',
  glow_item_frame: 'Marco luminoso',
  item_frame: 'Marco',
  glass: 'Cristal',
  glass_pane: 'Panel de cristal',
  chest: 'Cofre',
  hopper: 'Embudo',
  minecart: 'Vagoneta',
  target: 'Diana',
  stick: 'Palo',
  flint: 'Pedernal',
  charcoal: 'Carbón vegetal',
  obsidian: 'Obsidiana',
  nether_star: 'Estrella del Nether',
  nautilus_shell: 'Concha de náutilo',
  shulker_shell: 'Caparazón de shulker',
  phantom_membrane: 'Membrana de fantasma',
  ghast_tear: 'Lágrima de ghast',
  magma_cream: 'Crema de magma',
  magma_block: 'Bloque de magma',
  blaze_powder: 'Polvo de blaze',
  golden_apple: 'Manzana dorada',
  golden_carrot: 'Zanahoria dorada',
  glistering_melon_slice: 'Rodaja de sandía reluciente',
  rabbit_stew: 'Estofado de conejo',
  mushroom_stew: 'Estofado de setas',
  beetroot_soup: 'Sopa de remolacha',
  suspicious_stew: 'Estofado sospechoso',
  pumpkin_pie: 'Tarta de calabaza',
  bread: 'Pan',
  cake: 'Tarta',
  cookie: 'Galleta',
  baked_potato: 'Patata asada',
  potato: 'Patata',
  carrot: 'Zanahoria',
  beetroot: 'Remolacha',
  pumpkin: 'Calabaza',
  melon: 'Sandía',
  sweet_berries: 'Bayas dulces',
  glow_berries: 'Bayas luminosas',
  dried_kelp: 'Alga seca',
  honey_bottle: 'Frasco de miel',
  honeycomb: 'Panal',
  paper: 'Papel',
  book: 'Libro',
  bowl: 'Cuenco',
  egg: 'Huevo',
  leather: 'Cuero',
  rabbit_foot: 'Pata de conejo',
  rabbit_hide: 'Piel de conejo',
  rotten_flesh: 'Carne podrida',
  bone_meal: 'Harina de huesos',
  ink_sac: 'Saco de tinta',
  glow_ink_sac: 'Saco de tinta luminosa',
  cocoa_beans: 'Granos de cacao',
  wheat: 'Trigo',
  sugar: 'Azúcar',
  clay_ball: 'Bola de arcilla',
  clay: 'Arcilla',
  sand: 'Arena',
  sandstone: 'Arenisca',
  chiseled_sandstone: 'Arenisca cincelada',
  dirt: 'Tierra',
  coarse_dirt: 'Tierra estéril',
  stone: 'Piedra',
  smooth_stone: 'Piedra lisa',
  smooth_stone_slab: 'Losa de piedra lisa',
  cobblestone: 'Adoquín',
  deepslate: 'Pizarra profunda',
  cobbled_deepslate: 'Adoquín de pizarra profunda',
  tuff: 'Toba',
  blackstone: 'Piedra negra',
  ice: 'Hielo',
  packed_ice: 'Hielo compacto',
  blue_ice: 'Hielo azul',
  snowball: 'Bola de nieve',
  seagrass: 'Hierba marina',
  kelp: 'Alga',
  glow_lichen: 'Líquen luminoso',
  moss_block: 'Bloque de musgo',
  mud: 'Barro',
  dripstone_block: 'Bloque de estalagmita',
  pointed_dripstone: 'Estalagmita puntiaguda',
  composter: 'Compostera',
  note_block: 'Bloque musical',
  jukebox: 'Tocadiscos',
  chain: 'Cadena',
  iron_trapdoor: 'Trampilla de hierro',
  stone_axe: 'Hacha de piedra',
  shield: 'Escudo',
  saddle: 'Silla de montar',
  name_tag: 'Etiqueta',
  lead: 'Rienda',
  bucket: 'Cubo',
  water_bucket: 'Cubo de agua',
  lava_bucket: 'Cubo de lava',
  milk_bucket: 'Cubo de leche',
  allium: 'Allium',
  azure_bluet: 'Azure Bluets',
  cornflower: 'Aciano',
  dandelion: 'Diente de león',
  lily_of_the_valley: 'Lirio de los valles',
  oxeye_daisy: 'Margarita',
  poppy: 'Amapola',
  pink_tulip: 'Tulipán rosa',
  orange_tulip: 'Tulipán naranja',
  red_tulip: 'Tulipán rojo',
  white_tulip: 'Tulipán blanco',
  wither_rose: 'Rosa marchita',
  torchflower: 'Flor antorcha',
  torchflower_seeds: 'Semillas de flor antorcha',
  pitcher_pod: 'Vaina de planta jarra',
  spore_blossom: 'Flor de esporas',
  brown_mushroom: 'Seta marrón',
  red_mushroom: 'Seta roja',
  pumpkin_seeds: 'Semillas de calabaza',
  melon_seeds: 'Semillas de sandía',
  apple: 'Manzana',
  chicken: 'Pollo crudo',
  cooked_rabbit: 'Conejo asado',
  cod: 'Bacalao crudo',
  salmon: 'Salmón crudo',
  tropical_fish: 'Pez tropical',
  pufferfish: 'Pez globo',
  turtle_scute: 'Escama de tortuga',
  breeze_rod: 'Varilla de brisa',
  wind_charge: 'Carga de viento',
  fermented_spider_eye: 'Ojo de araña fermentado',
  spider_eye: 'Ojo de araña',
  gunpowder: 'Pólvora',
  ender_pearl: 'Perla de Ender',
  dragon_breath: 'Aliento de dragón',
  prismarine_shard: 'Fragmento de prismarina',
  prismarine_crystals: 'Cristales de prismarina',
  quartz: 'Cuarzo del Nether',
  gold_ingot: 'Lingote de oro',
  iron_ingot: 'Lingote de hierro',
  copper_ingot: 'Lingote de cobre',
  netherite_ingot: 'Lingote de netherita',
  amethyst_shard: 'Fragmento de amatista',
  black_dye: 'Tinte negro',
  blue_dye: 'Tinte azul',
  brown_dye: 'Tinte marrón',
  cyan_dye: 'Tinte cian',
  gray_dye: 'Tinte gris',
  green_dye: 'Tinte verde',
  light_blue_dye: 'Tinte azul claro',
  light_gray_dye: 'Tinte gris claro',
  lime_dye: 'Tinte lima',
  magenta_dye: 'Tinte magenta',
  orange_dye: 'Tinte naranja',
  pink_dye: 'Tinte rosa',
  purple_dye: 'Tinte morado',
  red_dye: 'Tinte rojo',
  white_dye: 'Tinte blanco',
  yellow_dye: 'Tinte amarillo',
  potion: 'Poción',
  blindness: 'Ceguera',
  night_vision: 'Visión nocturna',
  jump_boost: 'Salto',
  fire_resistance: 'Resistencia al fuego',
  regeneration: 'Regeneración',
  poison: 'Veneno',
  weakness: 'Debilidad',
  wither: 'Marchitez',
  saturation: 'Saturación',
};

const TAG_NAMES_ES = {
  'c:bones': 'Huesos',
  'c:bricks/normal': 'Ladrillos',
  'c:buckets/empty': 'Cubos vacíos',
  'c:chains': 'Cadenas',
  'c:chests/wooden': 'Cofres de madera',
  'c:concretes': 'Hormigón',
  'c:crops/wheat': 'Trigo',
  'c:drinks/milk': 'Leche',
  'c:dusts/glowstone': 'Polvo de piedra luminosa',
  'c:dusts/redstone': 'Redstone',
  'c:fertilizers': 'Fertilizante',
  'c:feathers': 'Plumas',
  'c:foods/bread': 'Pan',
  'c:foods/raw_meat': 'Carne cruda',
  'c:gunpowders': 'Pólvora',
  'c:leathers': 'Cuero',
  'c:mushrooms': 'Setas',
  'c:rods/blaze': 'Varilla de blaze',
  'c:rods/wooden': 'Palos',
  'c:seeds': 'Semillas',
  'c:slime_balls': 'Bolas de slime',
  'c:strings': 'Cuerda',
  'c:tools/shield': 'Escudo',
  'cobblemon:apples': 'Manzanas',
  'cobblemon:apricorn_logs': 'Troncos de bonguri',
  'cobblemon:apricorns': 'Bonguris',
  'cobblemon:berries': 'Bayas',
  'cobblemon:full_heal_bottles': 'Frascos de cura total',
  'cobblemon:full_heal_ingredients': 'Ingredientes de cura total',
  'cobblemon:held/terrain_seeds': 'Semillas de terreno',
  'cobblemon:mints': 'Mentas',
  'cobblemon:plaques': 'Tablillas',
  'cobblemon:pokedex_screen': 'Pantalla de Pokédex',
  'cobblemon:remedy_berries': 'Bayas medicinales',
  'cobblemon:saccharine_logs': 'Troncos de sacarina',
  'cobblemon:sandwich_veggies': 'Verduras para sándwich',
  'cobblemon:super_potion_ingredients': 'Ingredientes de superpoción',
  'cobblemon:terrain_plants': 'Plantas de terreno',
  'cobblemon:tier_1_poke_ball_materials': 'Materiales para Poké Balls de nivel 1',
  'cobblemon:tier_2_poke_ball_materials': 'Materiales para Poké Balls de nivel 2',
  'cobblemon:tier_3_poke_ball_materials': 'Materiales para Poké Balls de nivel 3',
  'cobblemon:tier_4_poke_ball_materials': 'Materiales para Poké Balls de nivel 4',
  'minecraft:buttons': 'Botones',
  'minecraft:chicken_food': 'Comida de pollo',
  'minecraft:enchantable/fishing': 'Cañas de pescar',
  'minecraft:planks': 'Tablas',
  'minecraft:saplings': 'Brotes',
  'minecraft:wooden_slabs': 'Losas de madera',
  'minecraft:wool': 'Lana',
};

const MATERIAL_NAMES_ES = {
  amethyst: 'amatista',
  diamond: 'diamante',
  lapis: 'lapislázuli',
  prismarine: 'prismarina',
  quartz: 'cuarzo',
  copper: 'cobre',
  gold: 'oro',
  iron: 'hierro',
  netherite: 'netherita',
};

const COLOR_NAMES_ES = {
  black: 'negro',
  blue: 'azul',
  brown: 'marrón',
  cyan: 'cian',
  gray: 'gris',
  green: 'verde',
  light_blue: 'azul claro',
  light_gray: 'gris claro',
  lime: 'lima',
  magenta: 'magenta',
  orange: 'naranja',
  pink: 'rosa',
  purple: 'morado',
  red: 'rojo',
  white: 'blanco',
  yellow: 'amarillo',
};

const ROD_BALL_NAMES = {
  poke: 'Poké',
  great: 'Super',
  ultra: 'Ultra',
  master: 'Master',
  safari: 'Safari',
  sport: 'Sport',
  park: 'Parque',
  dream: 'Ensueño',
  dive: 'Buceo',
  dusk: 'Ocaso',
  fast: 'Rápida',
  friend: 'Amistad',
  heal: 'Curación',
  heavy: 'Peso',
  level: 'Nivel',
  love: 'Amor',
  lure: 'Cebo',
  luxury: 'Lujo',
  moon: 'Luna',
  nest: 'Nido',
  net: 'Red',
  premier: 'Premier',
  quick: 'Veloz',
  repeat: 'Repetición',
  timer: 'Timer',
  cherish: 'Estimada',
  beast: 'Ente',
  feather: 'Pluma',
  gigaton: 'Gigatón',
  leaden: 'Plomo',
  wing: 'Ala',
  jet: 'Reactor',
  azure: 'Azul',
  citrine: 'Citrino',
  roseate: 'Rosada',
  slate: 'Pizarra',
  verdant: 'Verde',
  ivory: 'Marfil',
  jet: 'Azabache',
  origin: 'Origen',
};

function translateRodName(id) {
  if (!id.endsWith('_rod')) return null;
  const base = id.slice(0, -'_rod'.length);
  const ancient = base.startsWith('ancient_');
  const ball = ancient ? base.slice('ancient_'.length) : base;
  const label = ROD_BALL_NAMES[ball];
  if (!label) return null;
  return `Poké Caña ${label}${ancient ? ' Antigua' : ''}`;
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function ensureJar() {
  if (await exists(JAR_PATH)) return;
  await mkdir(CACHE_DIR, { recursive: true });
  console.log(`[download] ${FALLBACK_JAR_URL}`);
  const response = await fetch(FALLBACK_JAR_URL, {
    headers: { 'user-agent': USER_AGENT },
    signal: AbortSignal.timeout(600_000),
  });
  if (!response.ok || !response.body) {
    throw new Error(`No se pudo descargar Cobblemon: HTTP ${response.status}`);
  }
  await pipeline(
    Readable.fromWeb(response.body),
    createWriteStream(`${JAR_PATH}.part`)
  );
  const { rename } = await import('node:fs/promises');
  await rename(`${JAR_PATH}.part`, JAR_PATH);
}

function normalize(value) {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function countMap(counter, key, amount = 1) {
  counter.set(key, (counter.get(key) ?? 0) + amount);
}

function formatIngredients(counter) {
  return [...counter.entries()]
    .map(([name, count]) => `${count}× ${name}`)
    .join(' + ');
}

function formatTag(tag) {
  if (TAG_NAMES_ES[tag]) return TAG_NAMES_ES[tag];
  if (tag.startsWith('c:dyes/')) {
    const color = tag.slice('c:dyes/'.length);
    return `Tinte ${COLOR_NAMES_ES[color] ?? color}`;
  }
  if (tag.startsWith('c:gems/')) {
    const material = tag.slice('c:gems/'.length);
    return `Gema de ${MATERIAL_NAMES_ES[material] ?? material}`;
  }
  if (tag.startsWith('c:ingots/')) {
    const material = tag.slice('c:ingots/'.length);
    return `Lingote de ${MATERIAL_NAMES_ES[material] ?? material}`;
  }
  if (tag.startsWith('c:nuggets/')) {
    const material = tag.slice('c:nuggets/'.length);
    return `Pepita de ${MATERIAL_NAMES_ES[material] ?? material}`;
  }
  if (tag.startsWith('c:raw_materials/')) {
    const material = tag.slice('c:raw_materials/'.length);
    return `${humanizeIdentifier(MATERIAL_NAMES_ES[material] ?? material)} bruto`;
  }
  if (tag.startsWith('c:storage_blocks/')) {
    const material = tag.slice('c:storage_blocks/'.length);
    return `Bloque de ${MATERIAL_NAMES_ES[material] ?? material}`;
  }
  const path = tag.split('/').pop() ?? tag;
  return humanizeIdentifier(path.replace(/_/g, ' '));
}

function localizeItemId(id, langs) {
  const [namespace, ...rest] = id.split(':');
  const itemPath = rest.join(':');
  if (namespace === 'minecraft') {
    return (
      VANILLA_NAMES_ES[itemPath] ??
      humanizeIdentifier(itemPath.replace(/_/g, ' '))
    );
  }
  if (namespace === 'cobblemon') {
    const itemKey = `item.cobblemon.${itemPath}`;
    const blockKey = `block.cobblemon.${itemPath}`;
    const rodName = translateRodName(itemPath);
    return (
      langs.es[itemKey] ??
      langs.esMx[itemKey] ??
      langs.es[blockKey] ??
      langs.en[itemKey] ??
      langs.en[blockKey] ??
      rodName ??
      humanizeIdentifier(itemPath.replace(/_/g, ' '))
    );
  }
  return humanizeIdentifier(itemPath.replace(/_/g, ' '));
}

function collectIngredientObjects(value, output) {
  if (!value) return;
  if (Array.isArray(value)) {
    for (const item of value) collectIngredientObjects(item, output);
    return;
  }
  if (typeof value !== 'object') return;
  if (typeof value.item === 'string') {
    output.push({ item: value.item, count: value.count ?? 1 });
    return;
  }
  if (typeof value.tag === 'string') {
    output.push({ tag: value.tag });
    return;
  }
  if (Array.isArray(value.ingredients)) {
    collectIngredientObjects(value.ingredients, output);
    return;
  }
  // Alternativas tipo [[{item...},{tag...}]]: nos quedamos con la primera.
  if (value.type && Array.isArray(value.ingredients)) return;
}

function recipeIngredients(json, langs) {
  const counter = new Map();
  const type = json.type ?? '';
  const addItem = (id, amount = 1) => {
    const name = localizeItemId(id, langs);
    countMap(counter, name, amount);
  };
  const addTag = (tag, amount = 1) => {
    countMap(counter, formatTag(tag), amount);
  };
  const addIngredient = (ing) => {
    if (!ing) return;
    if (Array.isArray(ing)) {
      for (const item of ing) addIngredient(item);
      return;
    }
    if (typeof ing.item === 'string') addItem(ing.item, ing.count ?? 1);
    else if (typeof ing.tag === 'string') addTag(ing.tag, ing.count ?? 1);
  };

  if (Array.isArray(json.pattern) && json.key) {
    const letters = new Map();
    for (const row of json.pattern) {
      for (const char of row) {
        if (char.trim()) countMap(letters, char, 1);
      }
    }
    for (const [char, count] of letters) {
      const ingredient = json.key[char];
      if (!ingredient) continue;
      if (ingredient.item) addItem(ingredient.item, count);
      else if (ingredient.tag) addTag(ingredient.tag, count);
      else addIngredient(ingredient);
    }
    return formatIngredients(counter);
  }

  if (Array.isArray(json.ingredients)) {
    for (const ingredient of json.ingredients) addIngredient(ingredient);
  } else if (json.ingredient) {
    addIngredient(json.ingredient);
  }

  if (json.base) addIngredient(json.base);
  if (json.template) addIngredient(json.template);
  if (json.addition) addIngredient(json.addition);
  if (json.bottle) addIngredient(json.bottle);
  if (json.input) addIngredient(json.input);

  if (counter.size === 0 && type) {
    // Formato desconocido: recogemos objetos de primer nivel.
    const objects = [];
    collectIngredientObjects(json, objects);
    for (const obj of objects) {
      if (obj.item) addItem(obj.item);
      if (obj.tag) addTag(obj.tag);
    }
  }

  return formatIngredients(counter);
}

function recipeResultIds(json) {
  const results = [];
  const push = (value) => {
    if (!value) return;
    if (Array.isArray(value)) {
      for (const item of value) push(item);
      return;
    }
    if (typeof value === 'object') {
      const id = value.id ?? value.item;
      if (typeof id === 'string') results.push(id);
    }
  };
  if (json.result) {
    if (Array.isArray(json.result)) {
      for (const item of json.result) {
        if (item?.item?.id) results.push(item.item.id);
        else push(item);
      }
    } else if (json.result.id) results.push(json.result.id);
  }
  if (Array.isArray(json.results)) {
    for (const item of json.results) {
      if (item?.id) results.push(item.id);
    }
  }
  return results;
}

function stationLabel(type) {
  if (type === 'minecraft:crafting_shaped' || type === 'minecraft:crafting_shapeless') {
    return 'Mesa de trabajo';
  }
  if (
    type === 'minecraft:smelting' ||
    type === 'minecraft:blasting' ||
    type === 'minecraft:smoking' ||
    type === 'minecraft:campfire_cooking'
  ) {
    return 'Horno o fogata';
  }
  if (type === 'minecraft:stonecutting') return 'Cortadora de piedra';
  if (type === 'minecraft:smithing_transform') return 'Mesa de herrería';
  if (type === 'cobblemon:brewing_stand') return 'Soporte de pociones';
  if (
    type === 'cobblemon:cooking_pot' ||
    type === 'cobblemon:cooking_pot_shapeless'
  ) {
    return 'Olla de cocina';
  }
  return 'Mesa de trabajo';
}

function guessCategory(id, evolutionItems) {
  if (/_gem$/.test(id) || /_mint_leaf$/.test(id)) {
    return { slug: 'cobblemon-tm-materials', label: 'Materiales de MT' };
  }
  if (/_berry$/.test(id)) {
    return { slug: 'cobblemon-berries', label: 'Bayas' };
  }
  if (/_ball$/.test(id) || /_ball_/.test(id)) {
    return { slug: 'cobblemon-balls', label: 'Poké Balls' };
  }
  if (/_candy$/.test(id)) {
    return { slug: 'cobblemon-candy', label: 'Caramelos' };
  }
  if (evolutionItems.has(id)) {
    return { slug: 'cobblemon-evolution', label: 'Evolución' };
  }
  return { slug: 'cobblemon-items', label: 'Objetos de Cobblemon' };
}

await ensureJar();
const zip = new AdmZip(JAR_PATH);
const zipNames = zip.getEntries().map((entry) => entry.entryName);
const readZipJson = (name) => JSON.parse(zip.readAsText(name));

const langs = {
  en: readZipJson('assets/cobblemon/lang/en_us.json'),
  es: readZipJson('assets/cobblemon/lang/es_es.json'),
  esMx: readZipJson('assets/cobblemon/lang/es_mx.json'),
};

const [itemsPayload, movesPayload, names, namesEs] = await Promise.all([
  readFile('data/reference/items.json', 'utf8').then(JSON.parse),
  readFile('data/reference/moves.json', 'utf8').then(JSON.parse),
  readFile('data/reference/pokemon-names.json', 'utf8').then(JSON.parse),
  readFile('data/reference/pokemon-names-es.json', 'utf8').then(JSON.parse),
]);

const existingItems = itemsPayload.items;
const existingBySlug = new Map(existingItems.map((item) => [item.slug, item]));
const existingByNormalizedName = new Map();
for (const item of existingItems) {
  existingByNormalizedName.set(normalize(item.nameEn), item.slug);
  existingByNormalizedName.set(normalize(item.name), item.slug);
}

const moves = movesPayload.moves;
const movesByNormalized = new Map();
for (const move of moves) {
  movesByNormalized.set(normalize(move.slug), move);
  movesByNormalized.set(normalize(move.nameEn), move);
}

// Especies implementadas, movimientos TM y drops.
const speciesEntries = zipNames.filter(
  (name) => name.startsWith('data/cobblemon/species/') && name.endsWith('.json')
);
const speciesByIdentifier = new Map();
const implementedSpecies = [];
const tmMoveToPokemon = new Map();
const dropEntries = [];
const heldItemEvolutions = [];
const evolutionItemIds = new Set();

for (const entryName of speciesEntries) {
  const data = readZipJson(entryName);
  const identifier = path.basename(entryName, '.json');
  const dex = data.nationalPokedexNumber;
  if (!Number.isInteger(dex) || dex < 1 || dex > 1025) continue;
  speciesByIdentifier.set(identifier.toLowerCase(), {
    dex,
    name: data.name ?? identifier,
    implemented: data.implemented === true,
  });
  if (data.implemented !== true) continue;
  implementedSpecies.push({ dex, name: data.name ?? identifier });

  for (const move of data.moves ?? []) {
    const match = /^tm:(.+)$/i.exec(String(move));
    if (match) {
      const token = normalize(match[1]);
      if (!tmMoveToPokemon.has(token)) tmMoveToPokemon.set(token, new Set());
      tmMoveToPokemon.get(token).add(dex);
    }
  }

  for (const drop of data.drops?.entries ?? []) {
    if (typeof drop.item !== 'string' || !drop.item.startsWith('cobblemon:')) {
      continue;
    }
    const percentage = Number(drop.percentage ?? drop.chance ?? 0);
    dropEntries.push({
      itemId: drop.item.slice('cobblemon:'.length),
      dex,
      percentage,
    });
  }

  for (const evolution of data.evolutions ?? []) {
    for (const requirement of evolution.requirements ?? []) {
      if (requirement.variant === 'held_item' && requirement.itemCondition) {
        const itemId = String(requirement.itemCondition).split(':').pop();
        evolutionItemIds.add(itemId);
        heldItemEvolutions.push({
          itemId,
          fromDex: dex,
          toResult: String(evolution.result ?? '').toLowerCase(),
        });
      }
    }
  }
}

// Resolver evoluciones cuando ya tenemos todos los identificadores de especies.
const resolvedEvolutions = heldItemEvolutions
  .map((entry) => {
    const to = speciesByIdentifier.get(entry.toResult);
    if (!to) return null;
    return {
      itemId: entry.itemId,
      fromId: entry.fromDex,
      toId: to.dex,
    };
  })
  .filter(Boolean);

// TMs de Cobblemon.
const tmEntries = zipNames
  .filter((name) => name.startsWith('data/cobblemon/tms/') && name.endsWith('.json'))
  .sort();
const machines = [];
const cobbleverseMachineLocations = {};
const newItemIds = new Set();
const itemAcquisitions = new Map(); // slug -> acquisitions[]
const itemEvolutions = new Map(); // slug -> evolutions[]

const ensureAcquisitionList = (slug) => {
  if (!itemAcquisitions.has(slug)) itemAcquisitions.set(slug, []);
  return itemAcquisitions.get(slug);
};
const addAcquisition = (slug, entry) => {
  const list = ensureAcquisitionList(slug);
  const exists = list.some(
    (item) =>
      item.type === entry.type &&
      item.location === entry.location &&
      item.detail === entry.detail
  );
  if (!exists) list.push(entry);
};

const resolveItemSlug = (cobbleId, localizedName) => {
  const slug = slugify(cobbleId);
  if (existingBySlug.has(slug)) return slug;
  const normalizedName = normalize(localizedName);
  if (existingByNormalizedName.has(normalizedName)) {
    return existingByNormalizedName.get(normalizedName);
  }
  return slug;
};

let unmatchedTmMoves = 0;

tmEntries.forEach((entryName, index) => {
  const data = readZipJson(entryName);
  const moveName = String(data.moveName ?? path.basename(entryName, '.json'));
  const move =
    movesByNormalized.get(normalize(moveName)) ??
    movesByNormalized.get(
      normalize(langs.en[`cobblemon.move.${moveName}`] ?? '')
    );
  if (!move) {
    unmatchedTmMoves += 1;
    return;
  }

  const compatible = [
    ...(tmMoveToPokemon.get(normalize(moveName)) ??
      tmMoveToPokemon.get(normalize(langs.en[`cobblemon.move.${moveName}`] ?? '')) ??
      []),
  ].sort((a, b) => a - b);

  const slug = `tm-${move.slug}`;
  const recipeParts = (data.recipe ?? []).map((ingredient) => {
    const name = localizeItemId(ingredient.item ?? '', langs);
    return `${ingredient.count ?? 1}× ${name}`;
    }).filter(Boolean);
  const unlockable = (data.obtainMethods ?? []).some((method) =>
    String(method.variant ?? '').includes('unlockable')
  );
  const recipeText =
    recipeParts.length > 0
      ? `Receta: ${recipeParts.join(' + ')}`
      : 'Receta: no registrada';
  const unlockText = unlockable
    ? 'Se desbloquea al tener un Pokémon que conozca o pueda aprender el movimiento (o al registrarlo en el Data Monitor).'
    : 'Disponible desde el inicio en la Máquina de MT.';

  machines.push({
    slug,
    code: 'MT',
    kind: 'tm',
    number: index + 1,
    move: {
      slug: move.slug,
      name: move.name,
      nameEn: move.nameEn,
      type: move.type,
      damageClass: move.damageClass,
      power: move.power,
      accuracy: move.accuracy,
      pp: move.pp,
      description: move.effect,
      descriptionLanguage: move.effectLanguage,
    },
    compatible,
  });

  cobbleverseMachineLocations[slug] = {
    locations: ['Se fabrica en la Máquina de MT (TM Machine)'],
    details: [recipeText, unlockText],
  };

  for (const ingredient of data.recipe ?? []) {
    if (typeof ingredient.item === 'string' && ingredient.item.startsWith('cobblemon:')) {
      newItemIds.add(ingredient.item.slice('cobblemon:'.length));
    }
  }
});

// Recetas de objetos.
const recipeEntries = zipNames.filter(
  (name) => name.startsWith('data/cobblemon/recipe/') && name.endsWith('.json')
);
const supportedRecipe = (type) =>
  type.startsWith('minecraft:') || type.startsWith('cobblemon:');

for (const entryName of recipeEntries) {
  const data = readZipJson(entryName);
  const type = data.type ?? '';
  if (!supportedRecipe(type)) continue;
  if (type === 'minecraft:smithing_trim') continue;
  const resultIds = recipeResultIds(data).filter((id) =>
    id.startsWith('cobblemon:')
  );
  if (resultIds.length === 0) continue;

  const ingredientsText = recipeIngredients(data, langs);
  const station = stationLabel(type);

  for (const resultId of resultIds) {
    const cobbleId = resultId.slice('cobblemon:'.length);
    if (cobbleId === 'technical_machine') continue;
    newItemIds.add(cobbleId);
    const name = localizeItemId(resultId, langs);
    const slug = resolveItemSlug(cobbleId, name);
    addAcquisition(slug, {
      type: 'crafting',
      location: station,
      detail: ingredientsText ? `Receta: ${ingredientsText}` : undefined,
      repeatable: true,
      versionGroups: ['cobbleverse'],
    });
  }
}

// Drops de Pokémon.
for (const drop of dropEntries) {
  const id = drop.itemId;
  if (id === 'technical_machine') continue;
  newItemIds.add(id);
  const localizedName = localizeItemId(`cobblemon:${id}`, langs);
  const slug = resolveItemSlug(id, localizedName);
  const pokemonName =
    namesEs[names[drop.dex - 1]] ??
    humanizeIdentifier(names[drop.dex - 1] ?? `pokemon-${drop.dex}`);
  const percentage = Number.isFinite(drop.percentage) ? drop.percentage : 0;
  addAcquisition(slug, {
    type: 'wild-pokemon',
    location: `${pokemonName} (#${String(drop.dex).padStart(4, '0')})`,
    detail: `${percentage}% de probabilidad al debilitar o capturar`,
    repeatable: true,
    versionGroups: ['cobbleverse'],
  });
}

// Materiales de MT y evoluciones.
for (const itemId of newItemIds) {
  // Los materiales pueden no tener receta propia (se obtienen de otras formas),
  // pero los registramos como objetos de Cobbleverse.
  const localizedName = localizeItemId(`cobblemon:${itemId}`, langs);
  const slug = resolveItemSlug(itemId, localizedName);
  if (!existingBySlug.has(slug)) {
    // La entrada se crea en la fase de objetos nuevos.
  }
}

for (const evolution of resolvedEvolutions) {
  const localizedName = localizeItemId(`cobblemon:${evolution.itemId}`, langs);
  const slug = resolveItemSlug(evolution.itemId, localizedName);
  if (!itemEvolutions.has(slug)) itemEvolutions.set(slug, []);
  const list = itemEvolutions.get(slug);
  if (
    !list.some(
      (entry) => entry.fromId === evolution.fromId && entry.toId === evolution.toId
    )
  ) {
    list.push({
      fromId: evolution.fromId,
      toId: evolution.toId,
      kind: 'evolution',
    });
  }
}

// Objetos nuevos (los que no existen ya en PokeAPI).
const usedCategories = new Map();
const newItems = [];

for (const itemId of newItemIds) {
  const enKey = `item.cobblemon.${itemId}`;
  const blockKey = `block.cobblemon.${itemId}`;
  const nameEs =
    langs.es[enKey] ??
    langs.esMx[enKey] ??
    langs.es[blockKey] ??
    translateRodName(itemId) ??
    langs.en[enKey] ??
    langs.en[blockKey] ??
    humanizeIdentifier(itemId.replace(/_/g, ' '));
  const nameEn =
    langs.en[enKey] ??
    langs.en[blockKey] ??
    humanizeIdentifier(itemId.replace(/_/g, ' '));
  const slug = resolveItemSlug(itemId, nameEs);
  if (existingBySlug.has(slug)) continue;
  if (newItems.some((item) => item.slug === slug)) continue;

  const category = guessCategory(itemId, evolutionItemIds);
  const categoryLabel = category.label;
  usedCategories.set(category.slug, category);
  newItems.push({
    slug,
    name: nameEs,
    nameEn: nameEn,
    category: category.slug,
    categoryLabel,
    pocket: 'cobbleverse',
    pocketLabel: 'Cobbleverse',
    cost: null,
    flingPower: null,
    effect: `Objeto de Cobblemon (Cobbleverse): ${nameEs}.`,
    effectLanguage: 'es',
    descriptions: [],
    versionGroups: ['cobbleverse'],
    generations: [9],
  });
}

// Eliminar recetas duplicadas de objetos nuevos si no tienen datos.
const itemLocations = {};
for (const [slug, acquisitions] of itemAcquisitions.entries()) {
  if (!existingBySlug.has(slug) && !newItems.some((item) => item.slug === slug)) {
    continue;
  }
  const entry = { acquisitions };
  const evolutions = itemEvolutions.get(slug);
  if (evolutions && evolutions.length > 0) entry.evolutions = evolutions;
  itemLocations[slug] = entry;
}
// Incluir evoluciones de objetos existentes aunque no tuvieran adquisiciones.
for (const [slug, evolutions] of itemEvolutions.entries()) {
  if (!itemLocations[slug]) {
    if (existingBySlug.has(slug) || newItems.some((item) => item.slug === slug)) {
      itemLocations[slug] = { acquisitions: [], evolutions };
    }
  }
}

const categories = [...usedCategories.values()].map((category) => ({
  slug: category.slug,
  label: category.label,
  pocket: 'cobbleverse',
  pocketLabel: 'Cobbleverse',
}));

const payload = {
  generatedAt: new Date().toISOString(),
  source:
    'Cobblemon 1.8.4 official JAR data (MPL-2.0): tms, recipe, species, drops y lang es_es',
  items: newItems,
  categories,
  itemLocations,
  machines,
  machineLocations: cobbleverseMachineLocations,
};

await writeFile(OUT_FILE, `${JSON.stringify(payload)}\n`, 'utf8');

console.log(
  `Generados ${machines.length} MT de Cobbleverse (${unmatchedTmMoves} movimientos sin mapear) en ${OUT_FILE}`
);
console.log(
  `Generados ${newItems.length} objetos nuevos y ${Object.keys(itemLocations).length} objetos con datos de Cobbleverse`
);
console.log(
  `Drops: ${dropEntries.length}; recetas procesadas: ${recipeEntries.length}; especies implementadas: ${implementedSpecies.length}`
);
