import { and, asc, eq, ilike, ne } from 'drizzle-orm';
import { posts, reports, reviews, sessions, users, type User } from '@/db/schema';
import { verifyPassword } from './auth';
import { db } from './db';
import { AppError, notFound } from './errors';
import { history, shelf } from './library';

export async function byUsername(username: string) {
  const [u] = await (await db()).select().from(users).where(and(eq(users.username, username.toLowerCase()), eq(users.suspended, false)));
  return u ?? null;
}
export async function updateMe(user: User, patch: { bio: string; avatar: number; isPublic: boolean }) {
  await (await db()).update(users).set(patch).where(eq(users.id, user.id));
}
/** Cancella l'account e, a cascata, tutto ciò che gli appartiene. */
export async function deleteMe(user: User, password: string) {
  if (!(await verifyPassword(password, user.passwordHash))) throw new AppError(401, 'Password non corretta.');
  await notLastAdmin(user.id);
  await (await db()).delete(users).where(eq(users.id, user.id));
}
export async function exportMe(user: User) {
  const d = await db();
  const [items, log, r, p, s] = await Promise.all([
    shelf(user.id), history(user.id, 100_000),
    d.select().from(reviews).where(eq(reviews.userId, user.id)), d.select().from(posts).where(eq(posts.userId, user.id)),
    d.select().from(reports).where(eq(reports.reporterId, user.id)),
  ]);
  const { passwordHash: _, ...account } = user;
  return {
    account,
    libreria: items.map(({ anime, entry }) => ({ titolo: anime.title, ...entry })),
    cronologia: log.map((l) => ({ titolo: l.anime.title, episodio: l.episode, data: l.watchedAt })),
    recensioni: r, commenti: p, segnalazioni: s,
  };
}

export async function people(q = '') {
  return (await db()).select({ id: users.id, username: users.username, avatar: users.avatar, role: users.role, suspended: users.suspended, createdAt: users.createdAt })
    .from(users).where(ilike(users.username, `%${q.replace(/[\\%_]/g, '\\$&')}%`)).orderBy(asc(users.username)).limit(50);
}
async function notLastAdmin(id: string) {
  const d = await db();
  const [me] = await d.select({ role: users.role }).from(users).where(eq(users.id, id));
  if (me?.role !== 'admin') return;
  const [other] = await d.select({ id: users.id }).from(users).where(and(eq(users.role, 'admin'), ne(users.id, id), eq(users.suspended, false))).limit(1);
  if (!other) throw new AppError(409, 'Serve almeno un amministratore attivo.');
}
export async function managePerson(id: string, patch: { suspended?: boolean; role?: User['role'] }) {
  if (patch.suspended || (patch.role && patch.role !== 'admin')) await notLastAdmin(id);
  const d = await db();
  const [u] = await d.update(users).set(patch).where(eq(users.id, id)).returning({ id: users.id });
  if (!u) throw notFound('Utente');
  if (patch.suspended) await d.delete(sessions).where(eq(sessions.userId, id));
}
