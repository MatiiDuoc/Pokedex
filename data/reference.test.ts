import { describe, expect, it } from 'vitest';
import abilitiesPayload from './reference/abilities.json';
import itemsPayload from './reference/items.json';
import itemLocationsPayload from './reference/item-locations.json';
import machineLocationsPayload from './reference/machine-locations.json';
import machinesPayload from './reference/machines.json';
import moveLearnsetsPayload from './reference/move-learnsets.json';
import movesPayload from './reference/moves.json';
import pokemonNames from './reference/pokemon-names.json';
import pokemonNamesEs from './reference/pokemon-names-es.json';
import versionsPayload from './reference/versions.json';
import type {
  AbilitiesData,
  ItemLocationsData,
  ItemsData,
  MachineLocationsData,
  MachinesData,
  MoveLearnsetsData,
  MovesData,
  VersionsData,
} from '@/types/reference';
import {
  COBBLEVERSE_GAME,
  ITEM_GAMES,
  MAIN_GAMES,
  MACHINE_GAMES,
  getItemGameBySlug,
  getMachineGameBySlug,
} from '@/lib/reference-games';
import cobbleversePayload from './reference/cobbleverse.json';

const abilitiesData = abilitiesPayload as unknown as AbilitiesData;
const itemsData = itemsPayload as unknown as ItemsData;
const machinesData = machinesPayload as unknown as MachinesData;
const movesData = movesPayload as unknown as MovesData;
const learnsetsData = moveLearnsetsPayload as unknown as MoveLearnsetsData;
const itemLocationsData =
  itemLocationsPayload as unknown as ItemLocationsData;
const machineLocationsData =
  machineLocationsPayload as unknown as MachineLocationsData;
const versionsData = versionsPayload as unknown as VersionsData;
const cobbleverse = cobbleversePayload as unknown as {
  items: Array<{ slug: string; name: string }>;
  itemLocations: Record<
    string,
    { acquisitions?: Array<{ type: string; detail?: string; versionGroups: string[] }> }
  >;
  machines: Array<{
    slug: string;
    compatible: number[];
    move: { slug: string };
  }>;
  machineLocations: Record<
    string,
    { locations: string[]; details?: string[] }
  >;
};
const names = pokemonNames as string[];
const spanishNames = pokemonNamesEs as Record<string, string>;

describe('datos de referencia generados', () => {
  it('incluye nombres de las 1025 especies', () => {
    expect(names).toHaveLength(1025);
    expect(names[0]).toBe('bulbasaur');
    expect(names[24]).toBe('pikachu');
    expect(names[1024]).toBe('pecharunt');
  });

  it('genera habilidades con nombre, efecto y Pokémon', () => {
    expect(abilitiesData.abilities.length).toBeGreaterThanOrEqual(300);
    const slugs = abilitiesData.abilities.map((ability) => ability.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    const intimidate = abilitiesData.abilities.find(
      (ability) => ability.slug === 'intimidate'
    );
    expect(intimidate?.name).toBe('Intimidación');
    expect(intimidate?.effect).toMatch(/Ataque/i);
    expect(intimidate?.pokemon.some((entry) => entry.id === 23)).toBe(true);

    const sturdy = abilitiesData.abilities.find(
      (ability) => ability.slug === 'sturdy'
    );
    expect(sturdy?.name).toBe('Robustez');
    expect(sturdy?.effect.length).toBeGreaterThan(10);
  });

  it('genera objetos con categoría, efecto y disponibilidad', () => {
    expect(itemsData.items.length).toBeGreaterThan(1400);
    const slugs = itemsData.items.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).not.toContain('tm01');
    expect(slugs).not.toContain('hm01');

    const masterBall = itemsData.items.find(
      (item) => item.slug === 'master-ball'
    );
    expect(masterBall?.name).toBe('Master Ball');
    expect(masterBall?.categoryLabel).toBe('Poké Balls');
    expect(masterBall?.effect).toMatch(/Captura|Atrapa/);
    expect(masterBall?.generations).toContain(1);
    expect(masterBall?.versionGroups).toContain('scarlet-violet');

    const potion = itemsData.items.find((item) => item.slug === 'potion');
    expect(potion?.name).toBe('Poción');
    expect(potion?.effect).toMatch(/20 PS/);
    expect(potion?.cost).toBe(200);

    const heavyBall = itemsData.items.find(
      (item) => item.slug === 'heavy-ball'
    );
    expect(heavyBall?.effect).toMatch(/atrapar Pokémon de mucho peso/i);
    expect(
      itemsData.items.some((item) => item.category === 'dynamax-crystals')
    ).toBe(false);
    expect(
      itemsData.categories.some((category) => category.slug === 'healing')
    ).toBe(true);
  });

  it('genera MT, MO y DT por juego con movimientos y compatibilidad', () => {
    const scarlet = machinesData.versionGroups['scarlet-violet'];
    expect(scarlet?.machines.length).toBe(229);
    const tm01 = scarlet?.machines.find((machine) => machine.slug === 'tm01');
    expect(tm01?.code).toBe('MT01');
    expect(tm01?.kind).toBe('tm');
    expect(tm01?.move.slug).toBe('take-down');
    expect(tm01?.move.name).toBe('Derribo');
    expect(tm01?.move.description.length).toBeGreaterThan(5);
    expect(tm01?.compatible).toContain(25);

    const swordShield = machinesData.versionGroups['sword-shield'];
    expect(swordShield?.machines.some((machine) => machine.kind === 'tm')).toBe(true);
    expect(swordShield?.machines.some((machine) => machine.kind === 'tr')).toBe(true);
    expect(
      swordShield?.machines.find((machine) => machine.slug === 'tr00')?.code
    ).toBe('DT00');

    const redBlue = machinesData.versionGroups['red-blue'];
    expect(redBlue?.machines.some((machine) => machine.kind === 'hm')).toBe(true);

    expect(machinesData.versionGroups.colosseum?.machines.length).toBeGreaterThan(0);
    expect(machinesData.versionGroups.xd?.machines.length).toBeGreaterThan(0);
    expect(machinesData.versionGroups['legends-arceus']).toBeUndefined();
  });

  it('relaciona los juegos con sus version-groups', () => {
    expect(MAIN_GAMES).toHaveLength(22);
    expect(getMachineGameBySlug('scarlet-violet')?.machineVersionGroup).toBe(
      'scarlet-violet'
    );
    expect(getMachineGameBySlug('pokemon-colosseum')?.machineVersionGroup).toBe(
      'colosseum'
    );
    expect(MACHINE_GAMES.length).toBe(25);
    expect(ITEM_GAMES).toContain(COBBLEVERSE_GAME);
    expect(getItemGameBySlug('cobbleverse')?.slug).toBe('cobbleverse');
    expect(getMachineGameBySlug('cobbleverse')?.slug).toBe('cobbleverse');
  });

  it('incluye nombres de Pokémon en español', () => {
    expect(spanishNames['mr-mime']).toBe('Mr. Mime');
    expect(spanishNames['great-tusk']).toBe('Colmilargo');
    expect(spanishNames['iron-valiant']).toBe('Ferropaladín');
    expect(Object.keys(spanishNames)).toHaveLength(1025);
  });

  it('genera movimientos con estadísticas, efecto y aprendices', () => {
    expect(movesData.moves.length).toBeGreaterThan(900);
    const earthquake = movesData.moves.find(
      (move) => move.slug === 'earthquake'
    );
    expect(earthquake?.name).toBe('Terremoto');
    expect(earthquake?.type).toBe('ground');
    expect(earthquake?.damageClass).toBe('physical');
    expect(earthquake?.power).toBe(100);
    expect(earthquake?.effect.length).toBeGreaterThan(10);
    expect(earthquake?.descriptions.length).toBeGreaterThan(0);

    const scarletLearners = learnsetsData.learnsets.earthquake?.['scarlet-violet'];
    expect(scarletLearners?.levelUp?.some(([id]) => id === 50)).toBe(true);
    expect(Object.keys(learnsetsData.learnsets).length).toBeGreaterThan(700);
  });

  it('genera ubicaciones de objetos y MT/MO/DT', () => {
    const potion = itemLocationsData.items['potion'];
    expect(potion?.acquisitions?.length).toBeGreaterThan(0);
    expect(
      potion?.acquisitions?.some(
        (entry) =>
          entry.versionGroups.includes('red-blue') &&
          entry.location === 'Ciudad Verde'
      )
    ).toBe(true);

    const fireStone = itemLocationsData.items['fire-stone'];
    expect(
      fireStone?.evolutions?.some(
        (evolution) => evolution.fromId === 37 && evolution.toId === 38
      )
    ).toBe(true);

    const oranBerry = itemLocationsData.items['oran-berry'];
    expect(oranBerry?.heldBy?.some((entry) => entry.pokemonId === 263)).toBe(
      true
    );

    const kantoTm01 =
      machineLocationsData.versionGroups['red-blue']?.tm01;
    expect(kantoTm01?.locations.join(' ')).toMatch(/Mt\. Moon/);
    const paldeaTm01 =
      machineLocationsData.versionGroups['scarlet-violet']?.tm01;
    expect(paldeaTm01?.locations.join(' ')).toMatch(/East Province/);
    expect(versionsData.names.red).toBe('Rojo');

    // Nombres de zona traducidos al español.
    const potionNames = (potion?.acquisitions ?? [])
      .filter((entry) => entry.versionGroups.includes('red-blue'))
      .map((entry) => entry.location);
    expect(potionNames).toContain('Ciudad Verde');

    // Leyendas: Arceus no tiene MT, pero sí 61 movimientos de Move Shop.
    const arceusTutor = Object.entries(learnsetsData.learnsets).filter(
      ([, perVersion]) =>
        (perVersion['legends-arceus']?.tutor?.length ?? 0) > 0
    );
    expect(arceusTutor).toHaveLength(61);
    expect(machinesData.versionGroups['legends-arceus']).toBeUndefined();
  });

  it('integra Cobbleverse (Cobblemon 1.8.4): MT, recetas y objetos', () => {
    expect(cobbleverse.machines).toHaveLength(334);
    const thunderbolt = cobbleverse.machines.find(
      (machine) => machine.move.slug === 'thunderbolt'
    );
    expect(thunderbolt?.compatible).toContain(25);
    expect(cobbleverse.machineLocations['tm-thunderbolt']?.details?.join(' ')).toMatch(
      /Receta:/
    );
    expect(
      cobbleverse.machineLocations['tm-thunderbolt']?.details?.join(' ')
    ).toMatch(/desbloquea/i);
    expect(cobbleverse.items.some((item) => item.slug === 'ancient-azure-ball')).toBe(
      true
    );
    expect(
      cobbleverse.itemLocations['potion']?.acquisitions?.some((entry) =>
        entry.versionGroups.includes('cobbleverse')
      )
    ).toBe(true);
  });
});
