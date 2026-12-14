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
