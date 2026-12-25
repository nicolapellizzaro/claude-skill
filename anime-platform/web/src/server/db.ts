import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from '@/db/schema';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
const store = globalThis as unknown as { __animeDb?: Promise<Db> };
export const migrationsFolder = path.join(/* turbopackIgnore: true */ process.cwd(), 'drizzle');

/** Database vuoto in PGlite (PostgreSQL incorporato). Senza cartella vive in memoria: è quello dei test. */
export async function localDb(dir?: string): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const db = drizzle(await PGlite.create(dir), { schema });
  await migrate(db, { migrationsFolder });
  return db as unknown as Db;
}

async function open(): Promise<Db> {
  if (process.env.DATABASE_URL) {
    const { default: postgres } = await import('postgres');
    const { drizzle } = await import('drizzle-orm/postgres-js');
    return drizzle(postgres(process.env.DATABASE_URL, { max: 10 }), { schema }) as unknown as Db;
  }
  // I dati dimostrativi hanno account con password nota: mai per sbaglio in produzione.
  if (process.env.NODE_ENV === 'production' && process.env.DEMO !== '1') {
    throw new Error('DATABASE_URL non impostata. Per provare il sito con dati dimostrativi usare DEMO=1.');
  }
  const dir = process.env.DEMO_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), '.data', 'demo');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const db = await localDb(dir);
  const { seedDemo } = await import('@/db/demo');
  await seedDemo(db);
  return db;
}

export function db(): Promise<Db> {
  store.__animeDb ??= open().catch((e) => {
    store.__animeDb = undefined;
    throw e;
  });
  return store.__animeDb;
}
export const useDb = (d: Db) => {
  store.__animeDb = Promise.resolve(d);
};
export const isDemo = () => !process.env.DATABASE_URL;
