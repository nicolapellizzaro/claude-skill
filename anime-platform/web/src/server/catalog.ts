import { and, arrayContains, asc, count, desc, eq, gte, ilike, inArray, isNotNull, lte, or, sql, type SQL } from 'drizzle-orm';
import { anime, library, relations, type Anime } from '@/db/schema';
import { addDays, SEASONS, today } from '@/lib/labels';
import { MIN_VOTES, PAGE_SIZE, publicAverage } from '@/lib/rules';
import { db } from './db';

export const SORTS = { popolari: 'Più popolari', voto: 'Voto più alto', recenti: 'Più recenti', titolo: 'Titolo A-Z' } as const;
export type Filters = {
  q?: string; genere?: string; anno?: number; stagione?: keyof typeof SEASONS; studio?: string; voto?: number;
  ordina: keyof typeof SORTS; pagina: number;
};
export type Rated = Anime & { average: number | null; votes: number };

/** Legge i filtri dall'indirizzo e scarta in silenzio quelli non validi. */
export function parseFilters(p: Record<string, string | string[] | undefined>): Filters {
  const s = (k: string) => (typeof p[k] === 'string' ? p[k].trim().slice(0, 80) || undefined : undefined);
  const n = (k: string, lo: number, hi: number) => {
    const v = Number(s(k));
    return Number.isInteger(v) && v >= lo && v <= hi ? v : undefined;
  };
  const stagione = s('stagione');
  const ordina = s('ordina');
  return {
    q: s('q'), genere: s('genere'), studio: s('studio'), anno: n('anno', 1900, 2100), voto: n('voto', 1, 10),
    stagione: stagione && Object.hasOwn(SEASONS, stagione) ? (stagione as Filters['stagione']) : undefined,
    ordina: ordina && Object.hasOwn(SORTS, ordina) ? (ordina as Filters['ordina']) : 'popolari',
    pagina: n('pagina', 1, 10_000) ?? 1,
  };
}

async function votes() {
  const d = await db();
  return d.select({
    animeId: library.animeId,
    avg: sql<number>`avg(${library.rating})`.mapWith(Number).as('avg'),
    n: sql<number>`count(${library.rating})`.mapWith(Number).as('n'),
  }).from(library).where(isNotNull(library.rating)).groupBy(library.animeId).as('v');
}
type Row = { a: Anime; avg: number | null; n: number | null };
const rated = (r: Row): Rated => ({ ...r.a, votes: r.n ?? 0, average: publicAverage(r.avg, r.n ?? 0) });

export async function search(f: Filters) {
  const d = await db();
  const v = await votes();
  const like = f.q && `%${f.q.replace(/[\\%_]/g, '\\$&')}%`;
  const where: (SQL | undefined)[] = [
    like ? or(ilike(anime.title, like), ilike(anime.titleOriginal, like), ilike(anime.titleInternational, like)) : undefined,
    f.genere ? arrayContains(anime.genres, [f.genere]) : undefined,
    f.anno ? eq(anime.year, f.anno) : undefined,
    f.stagione ? eq(anime.season, f.stagione) : undefined,
    f.studio ? eq(anime.studio, f.studio) : undefined,
    f.voto ? and(gte(v.n, MIN_VOTES), gte(v.avg, f.voto)) : undefined,
  ];
  const order = {
    popolari: [desc(anime.popularity)],
    voto: [sql`case when ${v.n} >= ${MIN_VOTES} then ${v.avg} end desc nulls last`, desc(anime.popularity)],
    recenti: [sql`${anime.year} desc nulls last`, sql`${anime.season} desc nulls last`],
    titolo: [asc(sql`lower(${anime.title})`)],
  }[f.ordina];
  const [rows, [total]] = await Promise.all([
    d.select({ a: anime, avg: v.avg, n: v.n }).from(anime).leftJoin(v, eq(v.animeId, anime.id))
      .where(and(...where)).orderBy(...order, asc(anime.id)).limit(PAGE_SIZE).offset((f.pagina - 1) * PAGE_SIZE),
    d.select({ n: count() }).from(anime).leftJoin(v, eq(v.animeId, anime.id)).where(and(...where)),
  ]);
  return { items: rows.map(rated), total: total!.n, pages: Math.max(1, Math.ceil(total!.n / PAGE_SIZE)) };
}

export async function facets() {
  const d = await db();
  const [g, s, y] = await Promise.all([
    d.selectDistinct({ v: sql<string>`unnest(${anime.genres})`.as('v') }).from(anime).orderBy(sql`v`),
    d.selectDistinct({ v: anime.studio }).from(anime).where(isNotNull(anime.studio)).orderBy(anime.studio),
    d.selectDistinct({ v: anime.year }).from(anime).where(isNotNull(anime.year)).orderBy(desc(anime.year)),
  ]);
  return { genres: g.map((x) => x.v), studios: s.map((x) => x.v!), years: y.map((x) => x.v!) };
}

export async function bySlug(slug: string): Promise<Rated | null> {
  const d = await db();
  const v = await votes();
  const [r] = await d.select({ a: anime, avg: v.avg, n: v.n }).from(anime).leftJoin(v, eq(v.animeId, anime.id)).where(eq(anime.slug, slug));
  return r ? rated(r) : null;
}
export async function byIds(ids: number[]): Promise<Anime[]> {
  if (!ids.length) return [];
  const rows = await (await db()).select().from(anime).where(inArray(anime.id, ids));
  const map = new Map(rows.map((r) => [r.id, r]));
  return ids.flatMap((id) => map.get(id) ?? []);
}
export async function related(id: number) {
  return (await db()).select({ anime, kind: relations.kind }).from(relations)
    .innerJoin(anime, eq(anime.id, relations.relatedId)).where(eq(relations.animeId, id)).orderBy(anime.year);
}
/** Episodi in uscita da oggi ai prossimi sei giorni. */
export async function thisWeek() {
  return (await db()).select().from(anime)
    .where(and(gte(anime.nextEpisodeOn, today()), lte(anime.nextEpisodeOn, addDays(today(), 6))))
    .orderBy(asc(anime.nextEpisodeOn), desc(anime.popularity)).limit(12);
}
export async function trending(limit = 10) {
  return (await db()).select().from(anime).orderBy(desc(anime.popularity)).limit(limit);
}
export async function allSlugs() {
  return (await db()).select({ slug: anime.slug, updatedAt: anime.updatedAt }).from(anime).limit(50_000);
}
export async function correct(id: number, patch: Partial<Pick<Anime, 'title' | 'overview' | 'studio' | 'author' | 'airing'>>) {
  const [r] = await (await db()).update(anime).set({ ...patch, edited: true, updatedAt: new Date() }).where(eq(anime.id, id)).returning({ id: anime.id });
  return !!r;
}
