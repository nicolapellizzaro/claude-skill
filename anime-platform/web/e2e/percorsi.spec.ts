import { expect, test, type Page } from '@playwright/test';

const password = 'prova-anime-2026';
const name = (p: string) => `${p}_${Math.random().toString(36).slice(2, 8)}`;

async function enter(page: Page, who = 'giulia_demo') {
  await page.goto('/accedi');
  await page.getByLabel('Email').fill(`${who}@example.com`);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('main').getByRole('button', { name: 'Accedi' }).click();
  await expect(page).toHaveURL('/');
}
async function join(page: Page) {
  const user = name('e2e');
  await page.goto('/iscriviti');
  await page.getByLabel('Nome utente').fill(user);
  await page.getByLabel('Email').fill(`${user}@example.com`);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByLabel('Ho almeno 14 anni').check();
  await page.getByRole('button', { name: 'Crea il mio account' }).click();
  await expect(page).toHaveURL('/benvenuto');
  return user;
}

test('iscrizione, tre anime amati, consigli motivati, uscita', async ({ page }) => {
  const user = await join(page);
  await page.getByRole('button', { name: 'Settimo binario', exact: true }).click();
  await page.getByLabel('Cerca un titolo').fill('stazione');
  await expect(page.locator('.pick button')).toHaveCount(1);
  await page.getByRole('button', { name: 'Stazione Polare K' }).click();
  await page.getByLabel('Cerca un titolo').fill('');
  await page.getByRole('button', { name: 'Solo tasti bianchi' }).click();
  await page.getByRole('button', { name: 'Vedi i miei consigli' }).click();
  await expect(page.getByRole('heading', { name: 'Il prossimo, forse' })).toBeVisible();
  await expect(page.locator('.rail small').first()).toContainText(/Perché|Tra i più/);
  await page.goto('/profilo');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(user);
  await page.getByRole('button', { name: 'Esci' }).click();
  await expect(page.getByRole('heading', { name: 'Il tuo diario anime, senza spoiler' })).toBeVisible();
});

test('la discussione si scopre segnando l\'episodio, e i testi non arrivano prima', async ({ page }) => {
  await join(page);
  const secret = 'proprio lei a scrivere le lettere';
  await page.goto('/anime/linea-9-per-il-mare/episodio/7');
  await expect(page.getByText('Non sei ancora arrivato qui')).toBeVisible();
  expect(await page.content()).not.toContain(secret);
  await page.getByRole('button', { name: 'Segna episodio 7' }).click();
  await expect(page.getByText(secret)).toBeVisible();
  await page.getByLabel('Il tuo commento').fill('<img src=x onerror=alert(1)> Che episodio');
  await page.getByRole('button', { name: 'Invia' }).click();
  await expect(page.getByText('<img src=x onerror=alert(1)> Che episodio')).toBeVisible();
  await page.getByRole('button', { name: 'Cancella', exact: true }).click();
  await page.getByRole('button', { name: 'Cancella il commento' }).click();
  await expect(page.getByText('Che episodio')).toHaveCount(0);
});

test('chi non ha un account legge il catalogo e non gli spoiler', async ({ page }) => {
  await page.goto('/anime/linea-9-per-il-mare');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Linea 9 per il mare');
  await page.goto('/anime/linea-9-per-il-mare/episodio/7');
  await expect(page.getByRole('link', { name: 'Accedi per segnarlo' })).toBeVisible();
  await page.goto('/libreria');
  await expect(page).toHaveURL(/\/accedi\?da=/);
  expect((await page.goto('/admin'))!.url()).toContain('/accedi');
  expect((await page.goto('/anime/non-esiste'))!.status()).toBe(404);
  expect((await page.goto('/anime/linea-9-per-il-mare/episodio/99'))!.status()).toBe(404);
});

test('voto, preferito, recensione e avanzamento restano salvati', async ({ page }) => {
  await join(page);
  await page.goto('/anime/lanterne-di-novembre');
  await page.getByRole('button', { name: 'Ho visto il primo episodio' }).click();
  await expect(page.getByText('1 di 13')).toBeVisible();
  await page.getByLabel('Il tuo voto').selectOption('9');
  await expect(page.getByRole('status').filter({ hasText: 'Voto salvato' })).toBeVisible();
  await page.getByRole('button', { name: 'Preferito' }).click();
  await expect(page.getByRole('button', { name: 'Preferito' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('La tua recensione').fill('Troppo corta');
  await page.getByRole('button', { name: 'Pubblica la recensione' }).click();
  await expect(page.getByText('Scrivi almeno 20 caratteri.')).toBeVisible();
  await page.getByLabel('La tua recensione').fill('Un inizio che incuriosisce senza spiegare troppo.');
  await page.getByRole('button', { name: 'Pubblica la recensione' }).click();
  await expect(page.getByRole('article').getByText('Un inizio che incuriosisce senza spiegare troppo.')).toBeVisible();
  await page.goto('/libreria');
  await expect(page.getByText('Episodio 1 di 13, voto 9')).toBeVisible();
});

test('i filtri restano nell\'indirizzo', async ({ page }) => {
  await page.goto('/esplora');
  await page.getByLabel('Genere').selectOption('Mistero');
  await page.getByLabel('Anno').selectOption('2023');
  await page.getByRole('button', { name: 'Mostra' }).click();
  await expect(page).toHaveURL(/genere=Mistero/);
  await expect(page.locator('.grid .card')).toHaveCount(1);
  await page.reload();
  await expect(page.getByLabel('Genere')).toHaveValue('Mistero');
});

test('un moderatore valuta una segnalazione, un utente comune non entra', async ({ page, browser }) => {
  await enter(page);
  await page.goto('/admin');
  await expect(page.getByText('Nel finale muore il capitano')).toBeVisible();
  await page.getByRole('button', { name: 'Rimuovi' }).first().click();
  await expect(page.getByText('Nel finale muore il capitano')).toHaveCount(0);
  await page.goto('/anime/ombrelli-rossi/episodio/0');
  await expect(page.getByText('Commento non disponibile.')).toBeVisible();
  const other = await (await browser.newContext()).newPage();
  await enter(other, 'marco_k');
  expect((await other.goto('/admin'))!.status()).toBe(404);
  const r = await other.request.patch('/api/admin/anime/1', { data: { title: 'x' }, headers: { origin: new URL(other.url()).origin } });
  expect(r.status()).toBe(403);
});

test('difese: altra origine, dati non validi, rimandi esterni, intestazioni', async ({ page, request, baseURL }) => {
  const login = { data: { email: 'giulia_demo@example.com', password } };
  expect((await request.post('/api/auth/login', { ...login, headers: { origin: 'https://altro.example' } })).status()).toBe(403);
  expect((await request.post('/api/auth/login', login)).status()).toBe(403);
  expect((await request.post('/api/posts', { data: {}, headers: { origin: baseURL! } })).status()).toBe(401);
  expect((await request.post('/api/auth/register', { data: { username: 'a' }, headers: { origin: baseURL! } })).status()).toBe(400);
  const r = await page.goto('/accedi?da=//altro.example');
  expect(r!.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  await page.getByLabel('Email').fill('tommi@example.com');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('main').getByRole('button', { name: 'Accedi' }).click();
  await expect(page).toHaveURL('/');
  const cookie = (await page.context().cookies()).find((c) => c.name === 'sessione');
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Lax' });
});

test('cancellazione dell\'account', async ({ page }) => {
  const user = await join(page);
  await page.goto('/impostazioni');
  await page.getByText('Cancella l\'account').click();
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Cancella il mio account' }).click();
  await expect(page).toHaveURL('/');
  expect((await page.goto(`/u/${user}`))!.status()).toBe(404);
});
