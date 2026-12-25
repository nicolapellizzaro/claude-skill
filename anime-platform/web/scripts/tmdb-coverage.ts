/** Verifica approvata in Fase 1: quanti titoli di prova esistono su TMDB e quanti hanno la trama in italiano. */
import { readFileSync } from 'node:fs';
import { tmdb } from '@/server/tmdb';

if (!process.env.TMDB_TOKEN) throw new Error('Serve TMDB_TOKEN.');
type Hit = { genre_ids: number[]; original_language: string; overview: string; poster_path: string | null };
const titles = readFileSync(new URL('./titoli-prova.txt', import.meta.url), 'utf8').split('\n').map((t) => t.trim()).filter(Boolean);
const missing: string[] = [];
let italian = 0;
let poster = 0;
for (let i = 0; i < titles.length; i += 10) {
  await Promise.all(titles.slice(i, i + 10).map(async (q) => {
    const found = (await Promise.all((['tv', 'movie'] as const).map((k) => tmdb<{ results: Hit[] }>(`/search/${k}`, { query: q }))))
      .flatMap((r) => r.results).find((h) => h.original_language === 'ja' && h.genre_ids.includes(16));
    if (!found) return missing.push(q);
    if (found.overview) italian++;
    if (found.poster_path) poster++;
  }));
}
const pct = (n: number) => `${((n / titles.length) * 100).toFixed(1)}%`;
const found = titles.length - missing.length;
console.log(`Titoli: ${titles.length}\nTrovati: ${pct(found)} (soglia 90%)\nCon trama in italiano: ${pct(italian)} (soglia 70%)\nCon poster: ${pct(poster)}`);
if (missing.length) console.log(`Da controllare a mano: ${missing.join('; ')}`);
