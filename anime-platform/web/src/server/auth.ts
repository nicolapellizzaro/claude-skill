import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { and, count, eq, gt, lt, or } from 'drizzle-orm';
import { attempts, sessions, users, type User } from '@/db/schema';
import { db } from './db';
import { AppError } from './errors';

export const COOKIE = 'sessione';
const DAYS = 30;
const PARAMS = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((ok, ko) => scrypt(password.normalize('NFKC'), salt, 32, PARAMS, (e, k) => (e ? ko(e) : ok(k))));

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString('base64')}:${(await derive(password, salt)).toString('base64')}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [salt = '', key = ''] = stored.split(':');
  const expected = Buffer.from(key, 'base64');
  const actual = await derive(password, Buffer.from(salt, 'base64'));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const fingerprint = (token: string) => createHash('sha256').update(token).digest('hex');

/** Registra un tentativo e blocca oltre la soglia nella finestra indicata. */
export async function limit(key: string, max: number, minutes: number) {
  const d = await db();
  const since = new Date(Date.now() - minutes * 60_000);
  await d.delete(attempts).where(lt(attempts.at, new Date(Date.now() - 86_400_000)));
  await d.insert(attempts).values({ key });
  const [row] = await d.select({ n: count() }).from(attempts).where(and(eq(attempts.key, key), gt(attempts.at, since)));
  if (row!.n > max) throw new AppError(429, 'Troppi tentativi. Riprova tra qualche minuto.');
}

export async function register(input: { username: string; email: string; password: string }) {
  const d = await db();
  const username = input.username.toLowerCase();
  const email = input.email.toLowerCase();
  const passwordHash = await hashPassword(input.password);
  const [user] = await d.insert(users)
    .values({ username, email, passwordHash, avatar: randomBytes(1)[0]! % 6 })
    .onConflictDoNothing().returning();
  if (user) return user;
  const [taken] = await d.select({ email: users.email }).from(users).where(or(eq(users.username, username), eq(users.email, email)));
  throw new AppError(409, taken?.email === email
    ? 'Questa email ha già un account. Prova ad accedere.'
    : 'Questo nome utente è già usato. Scegline un altro.');
}

let decoy: Promise<string> | undefined;
export async function login(email: string, password: string) {
  const d = await db();
  const [user] = await d.select().from(users).where(eq(users.email, email.toLowerCase()));
  // Stesso tempo di risposta anche se l'email non esiste.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await (decoy ??= hashPassword('nessuno'))));
  if (!user || !ok) throw new AppError(401, 'Email o password non corretta.');
  if (user.suspended) throw new AppError(403, 'Questo account è sospeso.');
  return user;
}

export async function openSession(userId: string) {
  const d = await db();
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + DAYS * 86_400_000);
  await d.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await d.insert(sessions).values({ tokenHash: fingerprint(token), userId, expiresAt });
  return { token, expiresAt };
}
export async function closeSession(token: string) {
  await (await db()).delete(sessions).where(eq(sessions.tokenHash, fingerprint(token)));
}
export async function userByToken(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const [row] = await (await db()).select({ user: users }).from(sessions).innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, fingerprint(token)), gt(sessions.expiresAt, new Date()), eq(users.suspended, false)));
  return row?.user ?? null;
}
