import { expect, test } from '@playwright/test';

const PAGES = ['/', '/esplora', '/anime/linea-9-per-il-mare', '/anime/linea-9-per-il-mare/episodio/6', '/libreria', '/community', '/u/giulia_demo', '/impostazioni', '/admin', '/admin?vista=utenti', '/admin/anime/settimo-binario', '/benvenuto', '/privacy'];

test('nessuno scorrimento laterale, un solo h1, nessun errore, controlli con nome', async ({ page, isMobile }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/accedi');
  await page.getByLabel('Email').fill('giulia_demo@example.com');
  await page.getByLabel('Password', { exact: true }).fill('prova-anime-2026');
  await page.getByRole('main').getByRole('button', { name: 'Accedi' }).click();
  await expect(page).toHaveURL('/');
  if (isMobile) await expect(page.getByRole('navigation', { name: 'Principale, in basso' })).toBeVisible();
  for (const url of PAGES) {
    await page.goto(url);
    const r = await page.evaluate(() => {
      const visible = (e: Element) => e.getClientRects().length > 0;
      const el = [...document.querySelectorAll('button, a, input:not([type=hidden]), select, textarea')].filter(visible).filter((e) => !e.closest('[aria-hidden=true]'));
      const named = (e: Element) => e.getAttribute('aria-label') || e.textContent?.trim() || (e as HTMLInputElement).labels?.length;
      return {
        wide: document.documentElement.scrollWidth - innerWidth,
        h1: [...document.querySelectorAll('h1')].length,
        unnamed: el.filter((e) => !named(e)).map((e) => e.outerHTML.slice(0, 100)),
        small: el.filter((e) => e.matches('.btn, .tabs a, select')).filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 100)),
      };
    });
    expect(r, url).toEqual({ wide: expect.any(Number), h1: 1, unnamed: [], small: [] });
    expect(r.wide, url).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
