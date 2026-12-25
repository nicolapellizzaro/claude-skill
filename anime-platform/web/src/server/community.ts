import { and, asc, count, desc, eq, inArray, lte, or, sql } from 'drizzle-orm';
import { anime, library, posts, reports, reviews, users, type Anime, type User } from '@/db/schema';
import { canSee, SPOILER_REPORTS } from '@/lib/rules';
import { db, type Db } from './db';
import { AppError, notFound } from './errors';
import { entryFor } from './library';

const author = { username: users.username, avatar: users.avatar };
type Author = { username: string; avatar: number };
export type Post = { id: string; parentId: string | null; createdAt: Date; author: Author; body: string | null; mine: boolean };
export type Review = {
  id: string; createdAt: Date; author: Author; body: string | null; episodesSeen: number; rating: number | null; dropped: boolean; mine: boolean;
};

/**
 * Discussione di un episodio. Se la persona non ci è ancora arrivata, i testi non lasciano mai il server:
 * si restituisce solo quanti commenti ci sono.
 */
export async function discussion(show: Anime, episode: number, viewer: User | null, reveal = false) {
  const d = await db();
  const progress = (await entryFor(viewer?.id, show.id))?.progress ?? 0;
  const here = and(eq(posts.animeId, show.id), eq(posts.episode, episode));
  if (!canSee(episode, progress) && !reveal) {
    const [n] = await d.select({ n: count() }).from(posts).where(and(here, eq(posts.visibility, 'visibile')));
    return { covered: true as const, total: n!.n, progress };
  }
  const rows = await d.select({ p: posts, author }).from(posts).innerJoin(users, eq(users.id, posts.userId))
    .where(here).orderBy(asc(posts.createdAt)).limit(500);
  const list: Post[] = rows.map(({ p, author: a }) => ({
    id: p.id, parentId: p.parentId, createdAt: p.createdAt, author: a, mine: p.userId === viewer?.id,
    body: p.visibility === 'visibile' ? p.body : null,
  }));
  return { covered: false as const, posts: list, progress };
}

export async function counts(animeId: number) {
  const rows = await (await db()).select({ e: posts.episode, n: count() }).from(posts)
    .where(and(eq(posts.animeId, animeId), eq(posts.visibility, 'visibile'))).groupBy(posts.episode);
  return new Map(rows.map((r) => [r.e, r.n]));
}

export async function addPost(user: User, input: { animeId: number; episode: number; body: string; parentId?: string }) {
  const d = await db();
  const [show] = await d.select().from(anime).where(eq(anime.id, input.animeId));
  if (!show || input.episode > show.aired) throw notFound('Episodio');
  const progress = (await entryFor(user.id, show.id))?.progress ?? 0;
  if (!canSee(input.episode, progress)) throw new AppError(403, `Segna l'episodio ${input.episode} per partecipare.`);
  let parentId: string | null = null;
  if (input.parentId) {
    const [parent] = await d.select().from(posts).where(and(eq(posts.id, input.parentId), eq(posts.animeId, show.id), eq(posts.episode, input.episode)));
    if (!parent) throw notFound('Commento');
    parentId = parent.parentId ?? parent.id; // un solo livello di risposte
  }
  const [p] = await d.insert(posts).values({ animeId: show.id, episode: input.episode, userId: user.id, body: input.body, parentId }).returning({ id: posts.id });
  return p!;
}
/** Un commento con risposte lascia il segnaposto, così le risposte degli altri non spariscono. */
export async function deletePost(user: User, id: string) {
  const d = await db();
  const own = and(eq(posts.id, id), eq(posts.userId, user.id));
  await d.transaction(async (tx) => {
    const [p] = await tx.select({ id: posts.id }).from(posts).where(own).for('update');
    if (!p) throw notFound('Commento');
    const [reply] = await tx.select({ id: posts.id }).from(posts).where(eq(posts.parentId, id)).limit(1);
    if (reply) await tx.update(posts).set({ body: '', visibility: 'rimosso' }).where(own);
    else await tx.delete(posts).where(own);
  });
}

/** Ultimi commenti che la persona può leggere senza rovinarsi nulla. */
export async function safeFeed(viewer: User | null, limit = 20) {
  const d = await db();
  const base = d.select({ id: posts.id, body: posts.body, episode: posts.episode, createdAt: posts.createdAt, author, anime })
    .from(posts).innerJoin(anime, eq(anime.id, posts.animeId)).innerJoin(users, eq(users.id, posts.userId)).$dynamic();
  if (!viewer) return base.where(and(eq(posts.visibility, 'visibile'), eq(posts.episode, 0))).orderBy(desc(posts.createdAt)).limit(limit);
  return base.leftJoin(library, and(eq(library.animeId, posts.animeId), eq(library.userId, viewer.id)))
    .where(and(eq(posts.visibility, 'visibile'), or(eq(posts.episode, 0), lte(posts.episode, library.progress))))
    .orderBy(desc(posts.createdAt)).limit(limit);
}
/** Quanti commenti restano coperti nelle serie che sta seguendo. */
export async function shielded(viewer: User) {
  const [n] = await (await db()).select({ n: count() }).from(posts)
    .innerJoin(library, and(eq(library.animeId, posts.animeId), eq(library.userId, viewer.id), eq(library.status, 'in_visione')))
    .where(and(eq(posts.visibility, 'visibile'), sql`${posts.episode} > ${library.progress}`));
  return n!.n;
}

// ---------- Recensioni ----------

const reviewRow = { r: reviews, author, rating: library.rating, status: library.status };
const reviewQuery = (d: Db) => d.select(reviewRow).from(reviews).innerJoin(users, eq(users.id, reviews.userId))
  .leftJoin(library, and(eq(library.userId, reviews.userId), eq(library.animeId, reviews.animeId)));

export async function reviewsOf(show: Anime, viewer: User | null): Promise<Review[]> {
  const progress = (await entryFor(viewer?.id, show.id))?.progress ?? 0;
  const rows = await reviewQuery(await db()).where(and(eq(reviews.animeId, show.id), eq(reviews.visibility, 'visibile')))
    .orderBy(desc(reviews.createdAt)).limit(50);
  return rows.map(({ r, author: a, rating, status }) => {
    const mine = r.userId === viewer?.id;
    const hide = r.spoiler && !mine && r.episodesSeen > progress;
    return { id: r.id, createdAt: r.createdAt, author: a, body: hide ? null : r.body, episodesSeen: r.episodesSeen, rating, dropped: status === 'abbandonato', mine };
  });
}
export async function myReview(userId: string | undefined, animeId: number) {
  if (!userId) return null;
  const [r] = await (await db()).select().from(reviews).where(and(eq(reviews.userId, userId), eq(reviews.animeId, animeId)));
  return r ?? null;
}
export async function latestReviews(limit = 6) {
  return (await db()).select({ id: reviews.id, body: reviews.body, createdAt: reviews.createdAt, episodesSeen: reviews.episodesSeen, author, anime, rating: library.rating })
    .from(reviews).innerJoin(users, eq(users.id, reviews.userId)).innerJoin(anime, eq(anime.id, reviews.animeId))
    .leftJoin(library, and(eq(library.userId, reviews.userId), eq(library.animeId, reviews.animeId)))
    .where(and(eq(reviews.visibility, 'visibile'), eq(reviews.spoiler, false))).orderBy(desc(reviews.createdAt)).limit(limit);
}
export async function reviewsBy(userId: string) {
  return (await db()).select({ id: reviews.id, body: reviews.body, spoiler: reviews.spoiler, createdAt: reviews.createdAt, episodesSeen: reviews.episodesSeen, anime })
    .from(reviews).innerJoin(anime, eq(anime.id, reviews.animeId))
    .where(and(eq(reviews.userId, userId), eq(reviews.visibility, 'visibile'))).orderBy(desc(reviews.createdAt)).limit(50);
}
export async function saveReview(user: User, animeId: number, input: { body: string; spoiler: boolean }) {
  const progress = (await entryFor(user.id, animeId))?.progress ?? 0;
  if (progress === 0) throw new AppError(409, 'Segna almeno un episodio prima di scrivere una recensione.');
  const existing = await myReview(user.id, animeId);
  // Una modifica non deve far ricomparire un testo tolto o in attesa di un moderatore.
  if (existing && existing.visibility !== 'visibile') throw new AppError(403, 'La recensione è in revisione: per ora non si può modificare.');
  await (await db()).insert(reviews).values({ userId: user.id, animeId, ...input, episodesSeen: progress })
    .onConflictDoUpdate({ target: [reviews.userId, reviews.animeId], set: { ...input, episodesSeen: progress } });
}
export async function deleteReview(user: User, animeId: number) {
  await (await db()).delete(reviews).where(and(eq(reviews.userId, user.id), eq(reviews.animeId, animeId), eq(reviews.visibility, 'visibile')));
}

// ---------- Segnalazioni e moderazione ----------

export type Target = { postId: string; reviewId?: undefined } | { reviewId: string; postId?: undefined };
const table = (t: Target) => (t.postId ? posts : reviews);
const idOf = (t: Target) => (t.postId ?? t.reviewId)!;
const about = (t: Target) => (t.postId ? eq(reports.postId, t.postId) : eq(reports.reviewId, t.reviewId!));

export async function report(user: User, target: Target, reason: typeof reports.$inferSelect['reason']) {
  const d = await db();
  await d.transaction(async (tx) => {
    const t = table(target);
    const [item] = await tx.select({ owner: t.userId }).from(t).where(eq(t.id, idOf(target))).for('update');
    if (!item) throw notFound();
    if (item.owner === user.id) throw new AppError(400, 'Non puoi segnalare un tuo contenuto.');
    const [saved] = await tx.insert(reports).values({ reporterId: user.id, reason, ...target }).onConflictDoNothing().returning({ id: reports.id });
    if (!saved) throw new AppError(409, 'Hai già segnalato questo contenuto.');
    const [n] = await tx.select({ n: count() }).from(reports).where(and(about(target), eq(reports.reason, 'spoiler'), eq(reports.status, 'aperta')));
    if (n!.n >= SPOILER_REPORTS) await tx.update(t).set({ visibility: 'coperto' }).where(and(eq(t.id, idOf(target)), eq(t.visibility, 'visibile')));
  });
}

export async function openReports() {
  const d = await db();
  const rows = await d.select().from(reports).where(eq(reports.status, 'aperta')).orderBy(asc(reports.createdAt)).limit(500);
  const ids = (k: 'postId' | 'reviewId') => [...new Set(rows.flatMap((r) => r[k] ?? []))];
  const [p, r] = await Promise.all([
    ids('postId').length ? d.select({ id: posts.id, body: posts.body, visibility: posts.visibility, episode: posts.episode, author, anime })
      .from(posts).innerJoin(users, eq(users.id, posts.userId)).innerJoin(anime, eq(anime.id, posts.animeId)).where(inArray(posts.id, ids('postId'))) : [],
    ids('reviewId').length ? d.select({ id: reviews.id, body: reviews.body, visibility: reviews.visibility, episode: sql<null>`null`, author, anime })
      .from(reviews).innerJoin(users, eq(users.id, reviews.userId)).innerJoin(anime, eq(anime.id, reviews.animeId)).where(inArray(reviews.id, ids('reviewId'))) : [],
  ]);
  const reasons = (id: string) => rows.filter((x) => x.postId === id || x.reviewId === id).map((x) => x.reason);
  return [...p.map((x) => ({ ...x, kind: 'post' as const })), ...r.map((x) => ({ ...x, kind: 'review' as const }))]
    .map((x) => ({ ...x, reasons: reasons(x.id) }));
}
export async function decide(target: Target, remove: boolean) {
  const d = await db();
  await d.transaction(async (tx) => {
    const t = table(target);
    const [item] = await tx.update(t).set({ visibility: remove ? 'rimosso' : 'visibile' }).where(eq(t.id, idOf(target))).returning({ id: t.id });
    if (!item) throw notFound();
    await tx.update(reports).set({ status: remove ? 'accolta' : 'respinta' }).where(and(about(target), eq(reports.status, 'aperta')));
  });
}
