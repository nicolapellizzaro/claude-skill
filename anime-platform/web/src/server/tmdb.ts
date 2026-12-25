/** Lettura di TMDB e conversione nel nostro formato. Usato solo dagli script, mai durante la visita di una pagina. */
import type { anime } from '@/db/schema';

const API = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';

type Named = { name: string };
export type TmdbShow = {
  id: number; name?: string; title?: string; original_name?: string; original_title?: string; overview: string | null;
  first_air_date?: string; release_date?: string; status: string; popularity: number; genres: Named[];
  number_of_episodes?: number; number_of_seasons?: number; episode_run_time?: number[]; runtime?: number | null;
  last_episode_to_air?: { season_number: number; episode_number: number; runtime: number | null } | null;
  next_episode_to_air?: { air_date: string | null } | null;
  seasons?: { season_number: number; episode_count: number }[];
  created_by?: Named[]; production_companies: Named[]; poster_path: string | null; backdrop_path: string | null;
  videos?: { results: { site: string; type: string; key: string }[] };
  translations?: { translations: { iso_639_1: string; data: { name?: string; title?: string } }[] };
  'watch/providers'?: { results: Record<string, { link: string; flatrate?: { provider_name: string }[]; free?: { provider_name: string }[]; ads?: { provider_name: string }[] }> };
};

export async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const token = process.env.TMDB_TOKEN;
  const url = `${API}${path}?${new URLSearchParams({ language: 'it-IT', ...params })}`;
  for (let i = 0; ; i++) {
    const r = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: AbortSignal.timeout(20_000) });
    if (r.ok) return r.json() as Promise<T>;
    if (i >= 3 || (r.status !== 429 && r.status < 500)) throw new Error(`TMDB ${r.status} su ${path}`);
    await new Promise((ok) => setTimeout(ok, (Number(r.headers.get('retry-after')) || 2 ** i) * 1000));
  }
}
export const fetchShow = (kind: 'tv' | 'movie', id: number) =>
  tmdb<TmdbShow>(`/${kind}/${id}`, { append_to_response: 'videos,translations,watch/providers', include_video_language: 'it,ja,en' });

const slugify = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

export function toAnime(kind: 'tv' | 'movie', s: TmdbShow, now = new Date()): typeof anime.$inferInsert {
  const film = kind === 'movie';
  const title = s.name ?? s.title ?? '';
  const original = s.original_name ?? s.original_title ?? null;
  const start = s.first_air_date || s.release_date || null;
  const month = start ? Number(start.slice(5, 7)) : 0;
  const out = !!start && start <= now.toISOString().slice(0, 10);

  // TMDB numera gli episodi per stagione, noi di seguito. La stagione 0 contiene gli speciali.
  const real = (s.seasons ?? []).filter((x) => x.season_number > 0);
  const last = s.last_episode_to_air;
  const total = film ? 1 : Math.max(1, s.number_of_episodes ?? real.reduce((n, x) => n + x.episode_count, 0));
  const aired = film ? Number(out) : last && last.season_number > 0
    ? real.filter((x) => x.season_number < last.season_number).reduce((n, x) => n + x.episode_count, 0) + last.episode_number
    : 0;
  const airing = s.status === 'Canceled' ? 'cancellato'
    : s.status === 'Ended' || (film && out) ? 'concluso'
    : aired > 0 ? 'in_corso' : 'annunciato';
  const italy = s['watch/providers']?.results.IT;
  const en = s.translations?.translations.find((t) => t.iso_639_1 === 'en')?.data;
  const trailer = s.videos?.results.find((v) => v.site === 'YouTube' && v.type === 'Trailer');

  return {
    source: 'tmdb', sourceId: `${kind}:${s.id}`, slug: `${slugify(title) || slugify(en?.name ?? '') || kind}-${film ? 'f' : ''}${s.id}`,
    title, titleOriginal: original, titleInternational: en?.name || en?.title || null, overview: s.overview ?? '',
    author: s.created_by?.map((c) => c.name).join(', ') || null, studio: s.production_companies[0]?.name ?? null,
    year: start ? Number(start.slice(0, 4)) : null,
    season: month ? (['inverno', 'primavera', 'estate', 'autunno'] as const)[Math.floor((month - 1) / 3)] : null,
    airing, episodes: Math.max(total, aired), aired, seasons: s.number_of_seasons || 1,
    minutes: s.runtime || s.episode_run_time?.[0] || last?.runtime || null, nextEpisodeOn: s.next_episode_to_air?.air_date || null,
    genres: s.genres.map((g) => g.name).filter((g) => g !== 'Animazione'), popularity: s.popularity,
    posterUrl: s.poster_path && `${IMG}/w500${s.poster_path}`, backdropUrl: s.backdrop_path && `${IMG}/w1280${s.backdrop_path}`,
    trailerUrl: trailer ? `https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}` : null,
    providers: [...new Set([...(italy?.flatrate ?? []), ...(italy?.free ?? []), ...(italy?.ads ?? [])].map((p) => p.provider_name))],
    providersUrl: italy?.link ?? null, updatedAt: now,
  };
}
