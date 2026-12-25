/** Importa da TMDB le serie e i film d'animazione giapponesi più popolari. Uso: npm run tmdb:import -- 25 (pagine da 20). */
import { eq } from 'drizzle-orm';
import { anime } from '@/db/schema';
import { db } from '@/server/db';
import { fetchShow, tmdb, toAnime } from '@/server/tmdb';

if (!process.env.DATABASE_URL || !process.env.TMDB_TOKEN) throw new Error('Servono DATABASE_URL e TMDB_TOKEN.');
const pages = Math.min(500, Math.max(1, Number(process.argv[2]) || 5));
const d = await db();
let done = 0;
let failed = 0;

for (const kind of ['tv', 'movie'] as const) {
  for (let page = 1; page <= pages; page++) {
    const list = await tmdb<{ results: { id: number }[]; total_pages: number }>(`/discover/${kind}`, {
      with_genres: '16', with_original_language: 'ja', include_adult: 'false', sort_by: 'popularity.desc', page: String(page),
    });
    await Promise.all(list.results.map(async ({ id }) => {
      try {
        const row = toAnime(kind, await fetchShow(kind, id));
        if (!row.title) return;
        const [old] = await d.select({ id: anime.id, edited: anime.edited }).from(anime).where(eq(anime.sourceId, row.sourceId!));
        if (!old) await d.insert(anime).values(row);
        else {
          const { slug: _slug, title: _t, overview: _o, studio: _s, author: _a, airing: _st, ...live } = row;
          const { slug: _keep, ...all } = row; // l'indirizzo della scheda non cambia mai
          await d.update(anime).set(old.edited ? live : all).where(eq(anime.id, old.id));
        }
        done++;
      } catch (e) {
        failed++;
        console.error(kind, id, (e as Error).message);
      }
    }));
    console.log(`${kind}: pagina ${page} di ${Math.min(pages, list.total_pages)}`);
    if (page >= list.total_pages) break;
  }
}
console.log(`Schede aggiornate: ${done}. Errori: ${failed}.`);
process.exit(failed && !done ? 1 : 0);
