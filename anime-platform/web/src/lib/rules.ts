/** Regole del prodotto definite nel blueprint (Fase 2). Funzioni pure, senza accesso ai dati. */
import type { ListStatus } from '@/db/schema';

export const MIN_VOTES = 10;
export const SPOILER_REPORTS = 2;
export const PAGE_SIZE = 24;

/** Una discussione è visibile solo fino all'ultimo episodio segnato. L'episodio 0 è senza spoiler. */
export const canSee = (episode: number, progress: number) => episode <= progress;

/** La media compare solo quando i voti sono abbastanza. */
export const publicAverage = (avg: number | null, votes: number) => (avg !== null && votes >= MIN_VOTES ? avg : null);

type Entry = { status: ListStatus; progress: number };
type Show = { episodes: number; aired: number; airing: string };
export type Change = { status?: ListStatus; progress?: number };

/** Tiene coerenti stato e avanzamento quando ne cambia uno dei due. */
export function nextEntry(prev: Entry | null, show: Show, change: Change): Entry {
  const ended = show.airing === 'concluso' || show.airing === 'cancellato';
  const last = ended ? Math.max(show.aired, show.episodes) : show.aired;
  let status = change.status ?? prev?.status ?? 'da_vedere';
  let progress = Math.min(Math.max(change.progress ?? prev?.progress ?? 0, 0), last);

  if (change.status === 'completato') {
    if (!ended) throw new Error('non_concluso');
    progress = last;
  } else if (change.progress !== undefined && change.status === undefined) {
    if (ended && last > 0 && progress === last) status = 'completato';
    else if (progress > 0 && status !== 'abbandonato') status = 'in_visione';
    else if (progress === 0 && status === 'completato') status = 'da_vedere';
  }
  return { status, progress };
}

// ---------- Consigli ----------

export type Candidate = {
  id: number; title: string; genres: string[]; studio: string | null; episodes: number; popularity: number; relatedTo: number[];
};
export type Seen = Candidate & { status: ListStatus; rating: number | null; favorite: boolean };
export type Suggestion = { id: number; score: number; reason: string };

const WEIGHTS = { genre: 0.4, similar: 0.3, format: 0.15, trend: 0.15 };
const lengthBand = (n: number) => (n <= 3 ? 0 : n <= 13 ? 1 : n <= 26 ? 2 : 3);
const BAND = ['le storie brevi', 'le serie fino a 13 episodi', 'le serie fino a 26 episodi', 'le serie lunghe'];

/** Quanto un'opera è piaciuta, da -1 a 1. Zero significa "non lo sappiamo". */
export function taste(s: Pick<Seen, 'status' | 'rating' | 'favorite'>): number {
  if (s.rating !== null) return Math.max(-1, Math.min(1, (s.rating - 5.5) / 4.5 + (s.favorite ? 0.2 : 0)));
  if (s.favorite) return 1;
  return { completato: 0.4, in_visione: 0.2, abbandonato: -0.6, da_vedere: 0 }[s.status];
}

function likeness(a: Candidate, b: Candidate): number {
  if (a.relatedTo.includes(b.id) || b.relatedTo.includes(a.id)) return 1;
  const shared = a.genres.filter((g) => b.genres.includes(g)).length;
  const all = new Set([...a.genres, ...b.genres]).size || 1;
  return (shared / all) * 0.75 + (a.studio && a.studio === b.studio ? 0.25 : 0);
}

/** Ordina le opere e per ognuna indica il segnale che ha pesato di più. */
export function recommend(candidates: Candidate[], seen: Seen[], limit = 10): Suggestion[] {
  const known = new Set(seen.map((s) => s.id));
  const genre = new Map<string, number>();
  const bands = [0, 0, 0, 0];
  for (const s of seen) {
    const t = taste(s);
    for (const g of s.genres) genre.set(g, (genre.get(g) ?? 0) + t);
    if (s.status === 'completato') bands[lengthBand(s.episodes)]! += 1;
  }
  const topGenre = Math.max(1, ...genre.values());
  const topBand = Math.max(1, ...bands);
  const topTrend = Math.max(1, ...candidates.map((c) => c.popularity));
  const loved = seen.filter((s) => taste(s) >= 0.4);

  return candidates
    .filter((c) => !known.has(c.id))
    .map((c) => {
      const ranked = c.genres.map((g) => [g, genre.get(g) ?? 0] as const).sort((a, b) => b[1] - a[1]);
      const g = c.genres.length ? ranked.reduce((sum, [, v]) => sum + v, 0) / c.genres.length / topGenre : 0;
      let near: Seen | undefined;
      let sim = 0;
      for (const l of loved) {
        const v = likeness(c, l) * taste(l);
        if (v > sim) [sim, near] = [v, l];
      }
      const band = lengthBand(c.episodes);
      const parts = [
        { v: g * WEIGHTS.genre, reason: `Perché ti piace il genere ${ranked[0]?.[0]}` },
        { v: sim * WEIGHTS.similar, reason: near ? `Perché hai amato ${near.title}` : '' },
        { v: (bands[band]! / topBand) * WEIGHTS.format, reason: `Perché finisci spesso ${BAND[band]}` },
        { v: (c.popularity / topTrend) * WEIGHTS.trend, reason: 'Tra i più seguiti in questo momento' },
      ];
      const best = parts.reduce((a, b) => (b.v > a.v ? b : a));
      return { id: c.id, score: parts.reduce((s, p) => s + p.v, 0), reason: best.reason };
    })
    .sort((a, b) => b.score - a.score || a.id - b.id)
    .slice(0, limit);
}
