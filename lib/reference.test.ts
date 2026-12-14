import { describe, expect, it } from 'vitest';
import {
  getAbilityDescriptionForGame,
  getItemDescriptionForGame,
  isItemAvailableInGame,
  machineFieldsMatchQuery,
  matchesMachineQuery,
  normalizeSearchText,
} from './reference';
import type {
  AbilityEntry,
  ItemEntry,
  MachineEntry,
  ReferenceGame,
} from '@/types/reference';

const game = (overrides: Partial<ReferenceGame>): ReferenceGame => ({
  slug: 'scarlet-violet',
  title: 'Pokémon Escarlata y Púrpura',
  shortTitle: 'Escarlata / Púrpura',
  generation: 9,
  region: 'Paldea',
  releaseYear: 2022,
  versionGroup: 'scarlet-violet',
  itemVersionGroups: ['scarlet-violet', 'the-teal-mask', 'the-indigo-disk'],
  machineVersionGroup: 'scarlet-violet',
  isMainSeries: true,
  ...overrides,
});

const ability: AbilityEntry = {
  slug: 'intimidate',
  name: 'Intimidación',
  nameEn: 'Intimidate',
  generation: 3,
  effect: 'Al entrar en combate, reduce el Ataque del rival.',
  effectLanguage: 'es',
  descriptions: [
    {
      text: 'Baja el Ataque del rival.',
      language: 'es',
      versionGroups: ['ruby-sapphire', 'emerald'],
    },
    {
      text: 'Al entrar en combate, reduce el Ataque del rival.',
      language: 'es',
      versionGroups: ['scarlet-violet'],
    },
  ],
  pokemon: [{ id: 23, hidden: false }],
};

const item: ItemEntry = {
  slug: 'potion',
  name: 'Poción',
  nameEn: 'Potion',
  category: 'healing',
  categoryLabel: 'Curación',
  pocket: '2',
  pocketLabel: 'Medicina',
  cost: 200,
  flingPower: 30,
  effect: 'Restaura 20 PS.',
  effectLanguage: 'es',
  descriptions: [
    {
      text: 'Restaura 20 PS.',
      language: 'es',
      versionGroups: ['ruby-sapphire'],
    },
  ],
  versionGroups: ['ruby-sapphire', 'scarlet-violet'],
  generations: [1, 2, 3, 4, 5, 6, 7, 8, 9],
};

const machine: MachineEntry = {
  slug: 'tm01',
  code: 'MT01',
  kind: 'tm',
  number: 1,
  move: {
    slug: 'take-down',
    name: 'Derribo',
    nameEn: 'Take Down',
    type: 'normal',
    damageClass: 'physical',
    power: 90,
    accuracy: 85,
    pp: 20,
    description: 'Carga desmedida que también hiere al usuario.',
    descriptionLanguage: 'es',
  },
  compatible: [1, 4, 25],
};

describe('utilidades de referencia', () => {
  it('normaliza búsquedas sin acentos ni mayúsculas', () => {
    expect(normalizeSearchText('  Intimidación ')).toBe('intimidacion');
    expect(normalizeSearchText('Poké BALL')).toBe('poke ball');
  });

  it('obtiene la descripción de una habilidad según el juego', () => {
    const paldea = getAbilityDescriptionForGame(ability, game({}));
    expect(paldea?.text).toBe('Al entrar en combate, reduce el Ataque del rival.');
    expect(paldea?.isSpecific).toBe(true);

    const hoenn = getAbilityDescriptionForGame(
      ability,
      game({
        slug: 'ruby-sapphire',
        versionGroup: 'ruby-sapphire',
        itemVersionGroups: ['ruby-sapphire'],
        generation: 3,
      })
    );
    expect(hoenn?.text).toBe('Baja el Ataque del rival.');

    const kanto = getAbilityDescriptionForGame(
      ability,
      game({
        slug: 'red-blue-green',
        versionGroup: 'red-blue',
        itemVersionGroups: ['red-blue'],
        generation: 1,
      })
    );
    expect(kanto).toBeNull();
  });

  it('comprueba disponibilidad de objetos por juego', () => {
    const paldea = game({});
    const kanto = game({
      slug: 'red-blue-green',
      versionGroup: 'red-blue',
      itemVersionGroups: ['red-blue'],
      generation: 1,
    });
    const johto = game({
      slug: 'gold-silver',
      versionGroup: 'gold-silver',
      itemVersionGroups: ['gold-silver'],
      generation: 2,
    });

    expect(isItemAvailableInGame(item, paldea)).toBe(true);
    expect(isItemAvailableInGame(item, kanto)).toBe(true);
    expect(isItemAvailableInGame(item, johto)).toBe(true);
    // Sin descripción específica de esa versión, la UI usa item.effect.
    expect(getItemDescriptionForGame(item, paldea)).toBeNull();
    expect(getItemDescriptionForGame(item, kanto)).toBeNull();
    expect(
      getItemDescriptionForGame(
        item,
        game({
          slug: 'ruby-sapphire',
          versionGroup: 'ruby-sapphire',
          itemVersionGroups: ['ruby-sapphire'],
          generation: 3,
        })
      )?.text
    ).toBe('Restaura 20 PS.');

    const onlyGenOne = { ...item, generations: [1], versionGroups: ['ruby-sapphire'] };
    expect(isItemAvailableInGame(onlyGenOne, kanto)).toBe(true);
    expect(isItemAvailableInGame(onlyGenOne, johto)).toBe(false);
  });

  it('busca máquinas por código, movimiento o Pokémon compatible', () => {
    const pokemonSearch = (id: number) =>
      ({ 1: 'bulbasaur', 4: 'charmander', 25: 'pikachu pikachu' }[id] ?? '');

    expect(machineFieldsMatchQuery(machine, 'mt01')).toBe(true);
    expect(machineFieldsMatchQuery(machine, 'derribo')).toBe(true);
    expect(machineFieldsMatchQuery(machine, 'pikachu')).toBe(false);
    expect(matchesMachineQuery(machine, 'pikachu', pokemonSearch)).toBe(true);
    expect(matchesMachineQuery(machine, 'bulbasaur', pokemonSearch)).toBe(true);
    expect(matchesMachineQuery(machine, 'mewtwo', pokemonSearch)).toBe(false);
  });
});
