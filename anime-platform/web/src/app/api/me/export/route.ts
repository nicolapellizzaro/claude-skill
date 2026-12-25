import { currentUser } from '@/server/session';
import { exportMe } from '@/server/people';

export async function GET() {
  const user = await currentUser();
  if (!user) return new Response('Accedi per continuare.', { status: 401 });
  return new Response(JSON.stringify(await exportMe(user), null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="i-miei-dati.json"', 'Cache-Control': 'no-store' },
  });
}
