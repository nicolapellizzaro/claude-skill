import { z } from 'zod';
import { airing } from '@/db/schema';
import { correct } from '@/server/catalog';
import { notFound } from '@/server/errors';
import { endpoint, intOr404 } from '@/server/http';

const optional = z.string().trim().max(120).transform((s) => s || null);
export const PATCH = endpoint<'admin', z.ZodType<Parameters<typeof correct>[1]>, { id: string }>({
  access: 'admin',
  body: z.object({
    title: z.string().trim().min(1, 'Il titolo è obbligatorio.').max(200), overview: z.string().trim().max(5000),
    studio: optional, author: optional, airing: z.enum(airing.enumValues),
  }),
  async run({ params, body }) {
    if (!(await correct(intOr404(params.id), body))) throw notFound('Anime');
  },
});
