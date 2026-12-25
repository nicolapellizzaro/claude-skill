import { and, count, desc, eq, gt, inArray, sql } from 'drizzle-orm';
import { anime, dismissed, library, relations, watchLog, type Anime, type LibraryEntry, type ListStatus } from '@/db/schema';
import { nextEntry, recommend, type Candidate } from '@/lib/rules';
import { byIds } from './catalog';
import { db } from './db';
import { AppError, notFound } from './errors';

export type EntryChange = { status?: ListStatus; progress?: number; rating?: number | null; favorite?: boolean };

export async function entryFor(userId: string | undefined, animeId: number): Promise<LibraryEntry | null> {
  if (!userId) return null;
  const [e] = await (await db()).select().from(library).where(and(eq(library.userId, userId), eq(library.animeId, animeId)));
  return e ?? null;
}

export async function updateEntry(userId: string, animeId: number, change: EntryChange): Promise<LibraryEntry> {
  const d = await db();
  return d.transaction(async (tx) => {
    const [show] = await tx.select().from(anime).where(eq(anime.id, animeId));
    if (!show) throw notFound('Anime');
    // La riga si blocca: due clic ravvicinati non si sovrascrivono.
    await tx.insert(library).values({ userId, animeId, status: 'da_vedere' }).onConflictDoNothing();
    const [prev] = await tx.select().from(library).where(and(eq(library.userId, userId), eq(library.animeId, animeId))).for('update');

    let next;
    try {
      next = nextEntry(prev!, show, change);
    } catch {
      throw new AppError(409, 'La serie è ancora in corso: potrai completarla quando sarà finita.');
    }
    const rating = change.rating === undefined ? prev!.rating : change.rating;
    if (change.rating != null && next.progress === 0) throw new AppError(409, 'Segna almeno un episodio prima di votare.');

    if (next.progress > prev!.progress) {
      const seen = Array.from({ length: next.progress - prev!.progress }, (_, i) => ({ userId, animeId, episode: prev!.progress + i + 1 }));
      await tx.insert(watchLog).values(seen).onConflictDoNothing();
    } else if (next.progress < prev!.progress) {
      await tx.delete(watchLog).where(and(eq(watchLog.userId, userId), eq(watchLog.animeId, animeId), gt(watchLog.episode, next.progress)));
    }
    const [saved] = await tx.update(library)
      .set({ ...next, rating, favorite: change.favorite ?? prev!.favorite, updatedAt: new Date() })
      .where(and(eq(library.userId, userId), eq(library.animeId, animeId))).returning();
    return saved!;
  });
}

export async function removeEntry(userId: string, animeId: number) {
  const d = await db();
  await d.transaction(async (tx) => {
    await tx.delete(library).where(and(eq(library.userId, userId), eq(library.animeId, animeId)));
    await tx.delete(watchLog).where(and(eq(watchLog.userId, userId), eq(watchLog.animeId, animeId)));
  });
}

export type Shelf = { anime: Anime; entry: LibraryEntry };
export async function shelf(userId: string, o: { status?: ListStatus; favorite?: boolean; limit?: number } = {}): Promise<Shelf[]> {
  return (await db()).select({ anime, entry: library }).from(library).innerJoin(anime, eq(anime.id, library.animeId))
    .where(and(eq(library.userId, userId), o.status && eq(library.status, o.status), o.favorite ? eq(library.favorite, true) : undefined))
    .orderBy(desc(library.updatedAt)).limit(o.limit ?? 500);
}
export async function shelfCounts(userId: string) {
  const rows = await (await db()).select({ s: library.status, n: count() }).from(library).where(eq(library.userId, userId)).groupBy(library.status);
  return Object.fromEntries(rows.map((r) => [r.s, r.n])) as Partial<Record<ListStatus, number>>;
}
export async function history(userId: string, limit = 40) {
  return (await db()).select({ anime, episode: watchLog.episode, watchedAt: watchLog.watchedAt }).from(watchLog)
    .innerJoin(anime, eq(anime.id, watchLog.animeId)).where(eq(watchLog.userId, userId))
    .orderBy(desc(watchLog.watchedAt), desc(watchLog.episode)).limit(limit);
}

/** Le tre opere amate indicate all'inizio. Chi le ha amate le ha viste: contano come seguite fin dove sono uscite. */
export async function welcome(userId: string, ids: number[]) {
  const shows = await byIds(ids);
  for (const s of shows) {
    const last = s.airing === 'concluso' ? s.episodes : s.aired;
    await updateEntry(userId, s.id, { progress: last, favorite: true });
  }
}

export async function stats(userId: string) {
  const d = await db();
  const [[t], genres, [avg]] = await Promise.all([
    d.select({ episodes: count(), minutes: sql<number>`coalesce(sum(${anime.minutes}), 0)`.mapWith(Number) })
      .from(watchLog).innerJoin(anime, eq(anime.id, watchLog.animeId)).where(eq(watchLog.userId, userId)),
    d.select({ genre: sql<string>`unnest(${anime.genres})`.as('genre'), n: count() }).from(library)
      .innerJoin(anime, eq(anime.id, library.animeId)).where(and(eq(library.userId, userId), gt(library.progress, 0)))
      .groupBy(sql`genre`).orderBy(desc(count()), sql`genre`).limit(5),
    d.select({ v: sql<number | null>`avg(${library.rating})::float` }).from(library).where(eq(library.userId, userId)),
  ]);
  return { episodes: t!.episodes, hours: Math.round(t!.minutes / 60), genres, average: avg!.v };
}

/** Consigli per la persona, scelti tra le opere più popolari che non ha in lista e non ha scartato. */
export async function suggestions(userId: string, limit = 5) {
  const d = await db();
  const mine = await shelf(userId);
  const skipped = await d.select({ id: dismissed.animeId }).from(dismissed).where(eq(dismissed.userId, userId));
  const pool = await d.select().from(anime).orderBy(desc(anime.popularity)).limit(1000);
  const links = await d.select().from(relations).where(inArray(relations.animeId, [...pool.map((p) => p.id), 0]));
  const near = new Map<number, number[]>();
  for (const l of links) near.set(l.animeId, [...(near.get(l.animeId) ?? []), l.relatedId]);
  const card = (a: Anime): Candidate => ({ ...a, relatedTo: near.get(a.id) ?? [] });

  const skip = new Set(skipped.map((s) => s.id));
  const picks = recommend(
    pool.filter((p) => !skip.has(p.id) && p.airing !== 'annunciato').map(card),
    mine.map(({ anime: a, entry }) => ({ ...card(a), status: entry.status, rating: entry.rating, favorite: entry.favorite })),
    limit,
  );
  const shows = new Map(pool.map((p) => [p.id, p]));
  return picks.map((p) => ({ anime: shows.get(p.id)!, reason: p.reason }));
}
export async function dismiss(userId: string, animeId: number) {
  if (!(await byIds([animeId])).length) throw notFound('Anime');
  await (await db()).insert(dismissed).values({ userId, animeId }).onConflictDoNothing();
}
