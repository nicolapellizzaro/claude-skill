/** Servizi su un vero motore PostgreSQL. Con TEST_DATABASE_URL usa un server vuoto e già migrato, altrimenti PGlite in memoria. */
import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';
import { seedDemo } from '@/db/demo';
import { posts, reviews, sessions, users, watchLog, type Anime, type User } from '@/db/schema';
import { closeSession, limit, login, openSession, register, userByToken } from '@/server/auth';
import { bySlug, correct, facets, parseFilters, search } from '@/server/catalog';
import { addPost, decide, deletePost, discussion, openReports, report, reviewsOf, safeFeed, saveReview } from '@/server/community';
import { localDb, useDb, type Db } from '@/server/db';
import { dismiss, entryFor, stats, suggestions, updateEntry, welcome } from '@/server/library';
import { deleteMe, exportMe, managePerson } from '@/server/people';

let d: Db;
let linea: Anime;
let rail: Anime;
let anna: User;
let bruno: User;
let carla: User;
const user = (n: string) => register({ username: n, email: `${n}@Example.com`, password: 'una-password-lunga' });

beforeAll(async () => {
  if (process.env.TEST_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    d = await (await import('@/server/db')).db();
  } else {
    d = await localDb();
    useDb(d);
  }
  await seedDemo(d);
  [anna, bruno, carla] = await Promise.all([user('Anna'), user('bruno'), user('carla')]) as [User, User, User];
  linea = (await bySlug('linea-9-per-il-mare'))!;
  rail = (await bySlug('settimo-binario'))!;
});

describe('account', () => {
  it('accede ignorando le maiuscole e rifiuta password errate e duplicati', async () => {
    expect((await login('ANNA@example.com', 'una-password-lunga')).id).toBe(anna.id);
    await expect(login('anna@example.com', 'sbagliata')).rejects.toMatchObject({ status: 401 });
    await expect(login('nessuno@example.com', 'x')).rejects.toMatchObject({ status: 401 });
    await expect(user('anna')).rejects.toMatchObject({ status: 409 });
  });
  it('salva solo l\'impronta della sessione e la chiude', async () => {
    const { token } = await openSession(anna.id);
    expect((await userByToken(token))?.id).toBe(anna.id);
    expect((await d.select().from(sessions)).some((s) => s.tokenHash === token)).toBe(false);
    await closeSession(token);
    expect(await userByToken(token)).toBeNull();
  });
  it('blocca i tentativi ripetuti', async () => {
    for (let i = 0; i < 3; i++) await limit('prova', 3, 5);
    await expect(limit('prova', 3, 5)).rejects.toMatchObject({ status: 429 });
  });
});

describe('catalogo', () => {
  const find = (p: Record<string, string>) => search(parseFilters(p)).then((r) => r.items.map((i) => i.slug));
  it('cerca nei tre titoli e tratta % come testo', async () => {
    expect(await find({ q: 'linea 9' })).toEqual(['linea-9-per-il-mare']);
    expect(await find({ q: 'tidekeeper' })).toEqual(['il-custode-delle-maree']);
    expect(await find({ q: '灯籠' })).toEqual(['lanterne-di-novembre']);
    expect(await find({ q: '%' })).toEqual([]);
  });
  it('combina i filtri e ignora valori non validi', async () => {
    expect(await find({ genere: 'Mistero', studio: 'Atelier Brina', anno: '2023' })).toEqual(['settimo-binario']);
    expect(await find({ stagione: 'constructor', ordina: '__proto__', pagina: '-1' })).toHaveLength(20);
    const titles = (await search(parseFilters({ ordina: 'titolo' }))).items.map((i) => i.title.toLowerCase());
    expect(titles[0]).toBe('balena di nuvole');
  });
  it('filtra per voto solo dove i voti bastano', async () => {
    const { items } = await search(parseFilters({ voto: '8', ordina: 'voto' }));
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((i) => i.votes >= 10 && i.average! >= 8)).toBe(true);
    expect((await facets()).genres).toContain('Mistero');
  });
});

describe('libreria', () => {
  it('registra la cronologia e la corregge tornando indietro', async () => {
    await updateEntry(anna.id, linea.id, { progress: 4 });
    const mine = () => d.select().from(watchLog).where(eq(watchLog.userId, anna.id));
    expect(await mine()).toHaveLength(4);
    expect(await updateEntry(anna.id, linea.id, { progress: 2 })).toMatchObject({ status: 'in_visione', progress: 2 });
    expect(await mine()).toHaveLength(2);
    expect(await stats(anna.id)).toMatchObject({ episodes: 2, hours: 1 });
  });
  it('regge due clic contemporanei', async () => {
    await Promise.all([updateEntry(carla.id, linea.id, { progress: 3 }), updateEntry(carla.id, linea.id, { favorite: true })]);
    expect(await entryFor(carla.id, linea.id)).toMatchObject({ progress: 3, favorite: true });
  });
  it('vota solo chi ha visto qualcosa e non completa una serie in corso', async () => {
    await expect(updateEntry(anna.id, rail.id, { rating: 8 })).rejects.toMatchObject({ status: 409 });
    expect(await entryFor(anna.id, rail.id)).toBeNull();
    await expect(updateEntry(anna.id, linea.id, { status: 'completato' })).rejects.toMatchObject({ status: 409 });
    await expect(updateEntry(anna.id, 999_999, { progress: 1 })).rejects.toMatchObject({ status: 404 });
  });
  it('dopo il benvenuto propone consigli motivati e rispetta gli scarti', async () => {
    await welcome(bruno.id, [linea.id, rail.id, (await bySlug('stazione-polare'))!.id]);
    const first = await suggestions(bruno.id);
    expect(first).toHaveLength(5);
    expect(first.every((s) => s.reason.length > 5 && s.anime.id !== linea.id)).toBe(true);
    await dismiss(bruno.id, first[0]!.anime.id);
    expect((await suggestions(bruno.id)).map((s) => s.anime.id)).not.toContain(first[0]!.anime.id);
  });
});

describe('spoiler', () => {
  it('non invia mai i testi degli episodi non visti', async () => {
    const ahead = await discussion(linea, 7, anna);
    expect(ahead).toMatchObject({ covered: true, total: 2 });
    expect(JSON.stringify(ahead)).not.toContain('lettere');
    expect((await discussion(linea, 6, null)).covered).toBe(true);
    expect((await discussion(linea, 0, null)).covered).toBe(false);
    expect((await discussion(linea, 7, anna, true)).covered).toBe(false);
  });
  it('filtra anche la pagina Community', async () => {
    expect((await safeFeed(null, 100)).every((p) => p.episode === 0)).toBe(true);
    const mine = await safeFeed(anna, 100);
    expect(mine.every((p) => p.episode === 0 || (p.anime.id === linea.id && p.episode <= 2))).toBe(true);
  });
  it('copre le recensioni con spoiler a chi è più indietro', async () => {
    const seen = await reviewsOf(linea, anna);
    expect(seen.find((r) => r.author.username === 'luca_99')!.body).toBeNull();
    expect(seen.find((r) => r.author.username === 'ele_notte')!.body).not.toBeNull();
  });
  it('fa commentare solo chi è arrivato a quell\'episodio', async () => {
    await expect(addPost(anna, { animeId: linea.id, episode: 5, body: 'x' })).rejects.toMatchObject({ status: 403 });
    await expect(addPost(anna, { animeId: linea.id, episode: 12, body: 'x' })).rejects.toMatchObject({ status: 404 });
    await expect(addPost(anna, { animeId: linea.id, episode: 1, body: 'Bello' })).resolves.toHaveProperty('id');
  });
});

describe('moderazione', () => {
  it('copre il commento alla seconda segnalazione per spoiler e lo ripristina', async () => {
    const { id } = await addPost(bruno, { animeId: linea.id, episode: 0, body: 'Il finale è questo' });
    await expect(report(bruno, { postId: id }, 'spoiler')).rejects.toMatchObject({ status: 400 });
    await report(anna, { postId: id }, 'spoiler');
    await expect(report(anna, { postId: id }, 'spoiler')).rejects.toMatchObject({ status: 409 });
    const state = async () => (await d.select().from(posts).where(eq(posts.id, id)))[0]!.visibility;
    expect(await state()).toBe('visibile');
    await report(carla, { postId: id }, 'spoiler');
    expect(await state()).toBe('coperto');
    expect(JSON.stringify(await discussion(linea, 0, anna))).not.toContain('Il finale è questo');
    expect((await openReports()).find((r) => r.id === id)!.reasons).toEqual(['spoiler', 'spoiler']);
    await decide({ postId: id }, false);
    expect(await state()).toBe('visibile');
    expect((await openReports()).some((r) => r.id === id)).toBe(false);
  });
  it('una recensione rimossa non torna modificandola', async () => {
    await saveReview(anna, linea.id, { body: 'Una recensione abbastanza lunga.', spoiler: false });
    const [r] = await d.select().from(reviews).where(eq(reviews.userId, anna.id));
    await decide({ reviewId: r!.id }, true);
    await expect(saveReview(anna, linea.id, { body: 'Un altro testo abbastanza lungo.', spoiler: false })).rejects.toMatchObject({ status: 403 });
    expect((await reviewsOf(linea, carla)).some((x) => x.id === r!.id)).toBe(false);
  });
  it('cancellare un commento non elimina le risposte altrui', async () => {
    const { id } = await addPost(anna, { animeId: linea.id, episode: 0, body: 'Domanda' });
    const reply = await addPost(bruno, { animeId: linea.id, episode: 0, body: 'Risposta', parentId: id });
    await expect(deletePost(bruno, id)).rejects.toMatchObject({ status: 404 });
    await deletePost(anna, id);
    const left = await d.select().from(posts).where(eq(posts.id, id));
    expect(left[0]).toMatchObject({ body: '', visibility: 'rimosso' });
    expect(await d.select().from(posts).where(eq(posts.id, reply.id))).toHaveLength(1);
  });
  it('la sospensione chiude le sessioni e resta sempre un amministratore', async () => {
    const { token } = await openSession(carla.id);
    await managePerson(carla.id, { suspended: true });
    expect(await userByToken(token)).toBeNull();
    await expect(login('carla@example.com', 'una-password-lunga')).rejects.toMatchObject({ status: 403 });
    const [admin] = await d.select().from(users).where(eq(users.role, 'admin'));
    await expect(managePerson(admin!.id, { role: 'user' })).rejects.toMatchObject({ status: 409 });
  });
  it('corregge una scheda e la marca come modificata a mano', async () => {
    expect(await correct(rail.id, { overview: 'Trama corretta' })).toBe(true);
    expect(await bySlug('settimo-binario')).toMatchObject({ overview: 'Trama corretta', edited: true });
  });
});

describe('dati personali', () => {
  it('esporta senza la password e cancella tutto', async () => {
    const data = JSON.stringify(await exportMe(bruno));
    expect(data).toContain('Settimo binario');
    expect(data).not.toContain(bruno.passwordHash);
    await expect(deleteMe(bruno, 'sbagliata')).rejects.toMatchObject({ status: 401 });
    await deleteMe(bruno, 'una-password-lunga');
    expect(await d.select().from(watchLog).where(eq(watchLog.userId, bruno.id))).toHaveLength(0);
  });
});
