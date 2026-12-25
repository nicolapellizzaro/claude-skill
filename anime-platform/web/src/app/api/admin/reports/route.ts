import { z } from 'zod';
import { decide } from '@/server/community';
import { endpoint } from '@/server/http';

const remove = z.boolean();
export const POST = endpoint({
  access: 'moderator',
  body: z.union([z.strictObject({ postId: z.uuid(), remove }), z.strictObject({ reviewId: z.uuid(), remove })]),
  run: ({ body: { remove: gone, ...target } }) => decide(target, gone),
});
