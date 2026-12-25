import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Anime } from '@/db/schema';
import { ago, count } from '@/lib/labels';
import { Poster } from './art';
import { Avatar } from './avatar';

export const animeUrl = (a: Pick<Anime, 'slug'>) => `/anime/${a.slug}`;
export const episodeUrl = (a: Pick<Anime, 'slug'>, n: number) => `/anime/${a.slug}/episodio/${n}`;
export const lengthOf = (a: Anime) => (a.episodes === 1 && a.minutes ? `Film, ${a.minutes} min` : count(a.episodes, 'episodio', 'episodi'));

export function Card({ show, note, children, eager }: { show: Anime; note?: ReactNode; children?: ReactNode; eager?: boolean }) {
  return <article className="card"><Link className="cover" href={animeUrl(show)}><Poster show={show} eager={eager} /><strong>{show.title}</strong><small>{note ?? `${show.year ?? 'Data da definire'}, ${lengthOf(show)}`}</small></Link>{children}</article>;
}
export function Message({ author, when, meta, children, actions, replies }: { author: { username: string; avatar: number }; when: Date; meta?: ReactNode; children: ReactNode; actions?: ReactNode; replies?: ReactNode }) {
  return (
    <article className="msg"><Avatar n={author.avatar} /><div>
      <div className="row" style={{ gap: '2px 10px' }}><Link className="who" href={`/u/${author.username}`}>{author.username}</Link><time className="sm mut" dateTime={when.toISOString()}>{ago(when)}</time>{meta}</div>
      {children}{actions}{replies}
    </div></article>
  );
}
