import { z } from 'zod';
import { limit, openSession, register } from '@/server/auth';
import { clientIp, endpoint } from '@/server/http';
import { setSession } from '@/server/session';

export const POST = endpoint({
  access: 'public',
  body: z.object({
    username: z.string().trim().regex(/^[a-zA-Z0-9_]{3,20}$/, 'Il nome utente può avere da 3 a 20 lettere, numeri o trattini bassi.'),
    email: z.email('Controlla l\'indirizzo email.').max(200),
    password: z.string().min(10, 'La password deve avere almeno 10 caratteri.').max(128, 'La password è troppo lunga.'),
    age: z.literal(true, 'Per iscriverti devi avere almeno 14 anni.'),
  }),
  async run({ body, req }) {
    await limit(`iscrizione:${clientIp(req)}`, 10, 60);
    const user = await register(body);
    await setSession(await openSession(user.id));
  },
});
