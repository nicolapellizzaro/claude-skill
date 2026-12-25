import { z } from 'zod';
import { endpoint } from '@/server/http';
import { dismiss } from '@/server/library';

export const POST = endpoint({
  access: 'user',
  body: z.object({ animeId: z.int().positive() }),
  run: ({ user, body }) => dismiss(user.id, body.animeId),
});
