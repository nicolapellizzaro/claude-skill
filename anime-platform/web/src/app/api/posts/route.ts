import { z } from 'zod';
import { limit } from '@/server/auth';
import { addPost } from '@/server/community';
import { endpoint } from '@/server/http';

export const POST = endpoint({
  access: 'user',
  body: z.object({
    animeId: z.int().positive(),
    episode: z.int().min(0),
    parentId: z.uuid().optional(),
    body: z.string().trim().min(1, 'Scrivi qualcosa prima di inviare.').max(2000, 'Il commento supera i 2000 caratteri.'),
  }),
  async run({ user, body }) {
    await limit(`scrittura:${user.id}`, 30, 10);
    return addPost(user, body);
  },
});
