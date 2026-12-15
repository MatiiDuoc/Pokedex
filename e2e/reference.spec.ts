import { expect, test } from '@playwright/test';

test('las habilidades se pueden buscar y muestran su efecto y Pokémon', async ({
  page,
}) => {
  await page.goto('/habilidades');
  await page.locator('#ability-search').fill('Intimidación');
  await expect(
    page.getByRole('heading', { name: 'Intimidación' })
  ).toBeVisible();
  await page
    .getByRole('link', { name: /^Intimidación/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/habilidades\/intimidate$/);
  await expect(
    page.getByRole('heading', { name: 'Qué hace Intimidación' })
  ).toBeVisible();
  await expect(page.getByText('Pokémon con esta habilidad')).toBeVisible();
  await expect(page.getByRole('link', { name: /Gyarados/ }).first()).toBeVisible();
});

test('las MT se pueden buscar y muestran los Pokémon compatibles', async ({
  page,
}) => {
  await page.goto('/mt/scarlet-violet');
  await page.locator('#machine-search').fill('MT01');
  await expect(
    page.getByRole('heading', { name: 'Derribo', exact: true })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Ver compatibles' }).first().click();
  await expect(
    page.getByText(/MT01 · Derribo — Pokémon compatibles/)
  ).toBeVisible();
  await expect(page.locator('a[href="/pokedex/25"]').first()).toBeVisible();

  await page.locator('#machine-search').fill('Pikachu');
  await expect(page.getByText(/incluye compatibilidad con Pokémon/)).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Derribo', exact: true })
  ).toBeVisible();
});

test('los objetos se filtran por juego y muestran su ficha', async ({ page }) => {
  await page.goto('/objetos?juego=scarlet-violet&categoria=healing');
  await expect(
    page.getByRole('heading', { name: 'Poción', exact: true })
  ).toBeVisible();
  await page.getByRole('heading', { name: 'Poción', exact: true }).click();
  await expect(page).toHaveURL(/\/objetos\/potion$/);
  await expect(
    page.getByRole('heading', { name: 'Qué hace Poción' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Descripción por juego' })
  ).toBeVisible();
});

test('el autocompletado global encuentra habilidades', async ({ page }) => {
  await page.goto('/');
  const search = page.locator('#global-search');
  await search.fill('Intimidación');
  const option = page.getByRole('option', { name: /Intimidación/ }).first();
  await expect(option).toBeVisible();
  await option.click();
  await expect(page).toHaveURL(/\/habilidades\/intimidate$/);
});

test('la navegación principal enlaza a habilidades, MT/MO y objetos', async ({
  page,
}) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Navegación principal' });
  await expect(
    nav.getByRole('link', { name: 'Habilidades', exact: true })
  ).toBeVisible();
  await expect(
    nav.getByRole('link', { name: 'MT/MO', exact: true })
  ).toBeVisible();
  await expect(
    nav.getByRole('link', { name: 'Objetos', exact: true })
  ).toBeVisible();
  await nav.getByRole('link', { name: 'Habilidades', exact: true }).click();
  await expect(page).toHaveURL(/\/habilidades$/);
});

test('el menú lateral móvil muestra el enlace a habilidades', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  const sidebar = page.getByRole('dialog', { name: 'Menú de navegación' });
  await expect(sidebar).toBeVisible();
  const abilitiesLink = sidebar
    .getByRole('link', { name: /Habilidades/ })
    .first();
  await expect(abilitiesLink).toBeVisible();
  await abilitiesLink.click();
  await expect(page).toHaveURL(/\/habilidades$/);
});

test('el filtro de habilidades de la Pokédex incluye todas las habilidades', async ({
  page,
}) => {
  await page.goto('/pokedex?ability=intimidate&adv=1');
  await expect(page.locator('#advanced-ability')).toHaveValue('intimidate');
  await expect(
    page.locator('#advanced-ability option[value="intimidate"]')
  ).toHaveText('Intimidación');
  await expect(page.getByText('35 Pokémon encontrados')).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Ver qué hace esta habilidad/ })
  ).toHaveAttribute('href', '/habilidades/intimidate');
});

test('los movimientos se pueden buscar y muestran sus aprendices', async ({
  page,
}) => {
  await page.goto('/movimientos');
  await page.locator('#move-search').fill('Terremoto');
  await expect(
    page.getByRole('heading', { name: 'Terremoto', exact: true })
  ).toBeVisible();
  await page.getByRole('heading', { name: 'Terremoto', exact: true }).click();
  await expect(page).toHaveURL(/\/movimientos\/earthquake$/);
  await expect(
    page.getByRole('heading', { name: 'Pokémon que aprenden Terremoto' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'MT, MO y DT que lo enseñan' })
  ).toBeVisible();
  await page.locator('#move-learners-game').selectOption('red-blue-green');
  await expect(page.getByRole('button', { name: /Por nivel/ })).toBeVisible();
});

test('la ficha del Pokémon muestra sus movimientos y MT compatibles', async ({
  page,
}) => {
  await page.goto('/pokedex/25');
  await expect(
    page.getByRole('heading', { name: 'Movimientos y MT compatibles' })
  ).toBeVisible();
  await expect(
    page.locator('#movimientos').getByRole('button', { name: /MT \/ MO \/ DT/ })
  ).toBeVisible();
  await page.locator('#pokemon-moves-game').selectOption('red-blue-green');
  await page.getByRole('button', { name: /Por nivel/ }).click();
  await expect(
    page.locator('#movimientos a[href^="/movimientos/"]').first()
  ).toBeVisible();
});

test('las MT muestran dónde se consiguen en cada juego', async ({ page }) => {
  await page.goto('/mt/red-blue-green');
  await page.locator('#machine-search').fill('MT01');
  const card = page.locator('#machine-tm01');
  await expect(card).toBeVisible();
  await expect(card.getByText(/Dónde encontrarlo en/)).toBeVisible();
  await expect(card.getByText(/Mt\. Moon/)).toBeVisible();
});

test('los objetos muestran ubicaciones y evoluciones', async ({ page }) => {
  await page.goto('/objetos/potion?juego=red-blue-green');
  await expect(
    page.getByRole('heading', { name: 'Dónde encontrarlo' })
  ).toBeVisible();
  await expect(page.getByText('Ciudad Verde').first()).toBeVisible();

  await page.goto('/objetos/fire-stone');
  await expect(
    page.getByRole('heading', { name: 'Evoluciones con Piedra Fuego' })
  ).toBeVisible();
  await expect(page.locator('a[href="/pokedex/38"]').first()).toBeVisible();
});

test('el autocompletado global encuentra movimientos y nombres en español', async ({
  page,
}) => {
  await page.goto('/');
  const search = page.locator('#global-search');
  await search.fill('Colmilargo');
  const pokemonOption = page
    .getByRole('option', { name: /Colmilargo/ })
    .first();
  await expect(pokemonOption).toBeVisible();
  await pokemonOption.click();
  await expect(page).toHaveURL(/\/pokedex\/984(?:#.*)?$/);

  await page.goto('/');
  await search.fill('Terremoto');
  await expect(
    page.getByRole('option', { name: /Terremoto/ }).first()
  ).toBeVisible();
});

test('Leyendas: Arceus muestra el Move Shop en lugar de MT', async ({
  page,
}) => {
  await page.goto('/mt/legends-arceus');
  await expect(
    page.getByRole('heading', { name: 'Move Shop de Leyendas: Arceus' })
  ).toBeVisible();
  await expect(page.getByText(/no tiene MT ni MO/)).toBeVisible();
  await page.locator('#move-shop-search').fill('Rayo');
  const rayCard = page.locator('#move-shop-thunderbolt');
  await expect(rayCard).toBeVisible();
  await expect(
    rayCard.getByRole('heading', { name: 'Rayo', exact: true })
  ).toBeVisible();
  await rayCard.getByRole('button', { name: 'Ver compatibles' }).click();
  await expect(rayCard.locator('a[href="/pokedex/25"]').first()).toBeVisible();
});

test('Cobbleverse tiene MT con recetas y objetos propios', async ({
  page,
}) => {
  await page.goto('/mt/cobbleverse');
  await expect(
    page.getByRole('heading', { name: 'MT, MO y DT de Cobbleverse' })
  ).toBeVisible();
  await page.locator('#machine-search').fill('Rayo');
  const card = page.locator('#machine-tm-thunderbolt');
  await expect(card).toBeVisible();
  await expect(card.getByText(/Máquina de MT/)).toBeVisible();
  await expect(card.getByText(/Receta:/)).toBeVisible();

  await page.goto('/objetos?juego=cobbleverse&q=Azur');
  await expect(
    page.getByRole('heading', { name: 'Azur Ball antigua' })
  ).toBeVisible();
  await page.getByRole('heading', { name: 'Azur Ball antigua' }).click();
  await expect(page).toHaveURL(/\/objetos\/ancient-azure-ball$/);
  await expect(
    page.getByRole('heading', { name: 'Dónde encontrarlo' })
  ).toBeVisible();
  await expect(page.getByText(/Mesa de trabajo/).first()).toBeVisible();
});
