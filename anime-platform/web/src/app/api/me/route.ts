import { cookies } from 'next/headers';
import { z } from 'zod';
import { COOKIE, limit } from '@/server/auth';
import { endpoint } from '@/server/http';
import { deleteMe, updateMe } from '@/server/people';

export const PATCH = endpoint({
  access: 'user',
  body: z.object({ bio: z.string().trim().max(280, 'La presentazione supera i 280 caratteri.'), avatar: z.int().min(0).max(5), isPublic: z.boolean() }),
  run: ({ user, body }) => updateMe(user, body),
});
export const DELETE = endpoint({
  access: 'user',
  body: z.object({ password: z.string().min(1, 'Scrivi la password per confermare.').max(128) }),
  async run({ user, body }) {
    await limit(`cancellazione:${user.id}`, 10, 15);
    await deleteMe(user, body.password);
    (await cookies()).delete(COOKIE);
  },
});
