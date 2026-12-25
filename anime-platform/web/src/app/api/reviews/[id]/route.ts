import { z } from 'zod';
import { deleteReview, saveReview } from '@/server/community';
import { limit } from '@/server/auth';
import { endpoint, intOr404 } from '@/server/http';

type Body = { body: string; spoiler: boolean };
/** L'id è quello dell'anime: ogni persona ha una sola recensione per opera. */
export const PUT = endpoint<'user', z.ZodType<Body>, { id: string }>({
  access: 'user',
  body: z.object({
    body: z.string().trim().min(20, 'Scrivi almeno 20 caratteri.').max(5000, 'La recensione supera i 5000 caratteri.'),
    spoiler: z.boolean(),
  }),
  async run({ user, params, body }) {
    await limit(`scrittura:${user.id}`, 30, 10);
    await saveReview(user, intOr404(params.id), body);
  },
});
export const DELETE = endpoint<'user', z.ZodUndefined, { id: string }>({
  access: 'user',
  run: ({ user, params }) => deleteReview(user, intOr404(params.id)),
});
