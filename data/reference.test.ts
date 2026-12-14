import { describe, expect, it } from 'vitest';
import abilitiesPayload from './reference/abilities.json';
import itemsPayload from './reference/items.json';
import machinesPayload from './reference/machines.json';
import pokemonNames from './reference/pokemon-names.json';
import type { AbilitiesData, ItemsData, MachinesData } from '@/types/reference';
import { MAIN_GAMES, MACHINE_GAMES, getMachineGameBySlug } from '@/lib/reference-games';

const abilitiesData = abilitiesPayload as unknown as AbilitiesData;
const itemsData = itemsPayload as unknown as ItemsData;
const machinesData = machinesPayload as unknown as MachinesData;
const names = pokemonNames as string[];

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
    expect(MACHINE_GAMES.length).toBe(24);
  });
});
