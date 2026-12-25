import { z } from 'zod';
import { limit, login, openSession } from '@/server/auth';
import { clientIp, endpoint } from '@/server/http';
import { setSession } from '@/server/session';

export const POST = endpoint({
  access: 'public',
  body: z.object({ email: z.email('Controlla l\'indirizzo email.').max(200), password: z.string().min(1, 'Scrivi la password.').max(128) }),
  async run({ body, req }) {
    await limit(`accesso:${clientIp(req)}`, 40, 15);
    await limit(`accesso:${body.email.toLowerCase()}`, 10, 15);
    const user = await login(body.email, body.password);
    await setSession(await openSession(user.id));
  },
});
