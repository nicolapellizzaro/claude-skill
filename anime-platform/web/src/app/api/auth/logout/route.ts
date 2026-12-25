import { cookies } from 'next/headers';
import { closeSession, COOKIE } from '@/server/auth';
import { endpoint } from '@/server/http';

export const POST = endpoint({
  access: 'public',
  async run() {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (token) await closeSession(token);
    jar.delete(COOKIE);
  },
});
