import { z } from 'zod';
import { listStatus } from '@/db/schema';
import { endpoint, intOr404 } from '@/server/http';
import { removeEntry, updateEntry } from '@/server/library';

export const PUT = endpoint<'user', z.ZodType<Parameters<typeof updateEntry>[2]>, { id: string }>({
  access: 'user',
  body: z.object({
    status: z.enum(listStatus.enumValues).optional(),
    progress: z.int().min(0).max(10_000).optional(),
    rating: z.int().min(1).max(10).nullable().optional(),
    favorite: z.boolean().optional(),
  }),
  run: ({ user, params, body }) => updateEntry(user.id, intOr404(params.id), body),
});
export const DELETE = endpoint<'user', z.ZodUndefined, { id: string }>({
  access: 'user',
  run: ({ user, params }) => removeEntry(user.id, intOr404(params.id)),
});
