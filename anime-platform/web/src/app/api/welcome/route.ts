import { z } from 'zod';
import { endpoint } from '@/server/http';
import { welcome } from '@/server/library';

export const POST = endpoint({
  access: 'user',
  body: z.object({ ids: z.array(z.int().positive()).min(3, 'Scegli almeno tre anime.').max(10, 'Bastano dieci anime.') }),
  run: ({ user, body }) => welcome(user.id, body.ids),
});
