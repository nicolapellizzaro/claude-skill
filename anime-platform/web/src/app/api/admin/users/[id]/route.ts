import { z } from 'zod';
import { role } from '@/db/schema';
import { endpoint, uuidOr404 } from '@/server/http';
import { managePerson } from '@/server/people';

export const PATCH = endpoint<'admin', z.ZodType<Parameters<typeof managePerson>[1]>, { id: string }>({
  access: 'admin',
  body: z.object({ suspended: z.boolean().optional(), role: z.enum(role.enumValues).optional() })
    .refine((b) => Object.keys(b).length > 0, 'Nessuna modifica indicata.'),
  run: ({ params, body }) => managePerson(uuidOr404(params.id), body),
});
