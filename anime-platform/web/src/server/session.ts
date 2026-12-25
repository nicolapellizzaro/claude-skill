import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { COOKIE, userByToken } from './auth';

export const currentUser = cache(async () => userByToken((await cookies()).get(COOKIE)?.value));

export async function requireUser(back: string) {
  return (await currentUser()) ?? redirect(`/accedi?da=${encodeURIComponent(back)}`);
}
/** Accetta solo percorsi interni, per non rimandare a siti esterni dopo l'accesso. */
export const safePath = (p: unknown) => (typeof p === 'string' && /^\/(?![/\\])/.test(p) ? p : '/');

export async function setSession(s: { token: string; expiresAt: Date }) {
  (await cookies()).set(COOKIE, s.token, {
    httpOnly: true, sameSite: 'lax', path: '/', expires: s.expiresAt,
    secure: (process.env.SITE_URL ?? '').startsWith('https://'),
  });
}
