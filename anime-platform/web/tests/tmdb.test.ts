import { describe, expect, it } from 'vitest';
import { toAnime, type TmdbShow } from '@/server/tmdb';

/** Dati inventati con la forma documentata da TMDB. */
const show: TmdbShow = {
  id: 42, name: 'Città è Mare', original_name: '海の街', overview: '', first_air_date: '2025-10-04', status: 'Returning Series', popularity: 12.5,
  genres: [{ name: 'Animazione' }, { name: 'Dramma' }], number_of_episodes: 36, number_of_seasons: 2, episode_run_time: [],
  seasons: [{ season_number: 0, episode_count: 5 }, { season_number: 1, episode_count: 24 }, { season_number: 2, episode_count: 12 }],
  last_episode_to_air: { season_number: 2, episode_number: 3, runtime: 24 }, next_episode_to_air: { air_date: '2026-01-10' },
  production_companies: [], poster_path: '/p.jpg', backdrop_path: null,
  'watch/providers': { results: { IT: { link: 'https://www.themoviedb.org/x', flatrate: [{ provider_name: 'A' }], ads: [{ provider_name: 'A' }] } } },
};

describe('conversione da TMDB', () => {
  it('numera gli episodi di seguito, senza speciali', () => {
    expect(toAnime('tv', show)).toMatchObject({
      sourceId: 'tv:42', slug: 'citta-e-mare-42', aired: 27, episodes: 36, airing: 'in_corso', season: 'autunno', year: 2025,
      genres: ['Dramma'], providers: ['A'], minutes: 24, posterUrl: 'https://image.tmdb.org/t/p/w500/p.jpg',
    });
  });
  it('tratta i film come un solo episodio', () => {
    const film = { ...show, name: undefined, title: 'Film', release_date: '2099-01-01', first_air_date: undefined, status: 'Planned', runtime: 100 };
    expect(toAnime('movie', film)).toMatchObject({ sourceId: 'movie:42', episodes: 1, aired: 0, airing: 'annunciato', minutes: 100 });
  });
});
