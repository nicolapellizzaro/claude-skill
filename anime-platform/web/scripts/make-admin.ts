import { eq } from 'drizzle-orm';
import { users } from '@/db/schema';
import { db } from '@/server/db';

const name = process.argv[2]?.toLowerCase();
if (!name || !process.env.DATABASE_URL) throw new Error('Uso: DATABASE_URL=... npm run db:admin -- nome_utente');
const [u] = await (await db()).update(users).set({ role: 'admin' }).where(eq(users.username, name)).returning();
console.log(u ? `${u.username} ora è amministratore.` : 'Utente non trovato: prima deve iscriversi dal sito.');
process.exit(u ? 0 : 1);
