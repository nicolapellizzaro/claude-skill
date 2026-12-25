import { ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { animeUrl, episodeUrl, Message } from '@/components/cards';
import { MarkEpisode } from '@/components/library-controls';
import { PostActions, PostForm } from '@/components/talk';
import { count } from '@/lib/labels';
import { bySlug } from '@/server/catalog';
import { discussion, type Post } from '@/server/community';
import { currentUser } from '@/server/session';

type Props = { params: Promise<{ slug: string; n: string }>; searchParams: Promise<{ scopri?: string }> };
const load = cache(async (slug: string, n: string) => {
  const a = await bySlug(slug);
  if (!a || !/^\d{1,5}$/.test(n) || Number(n) > a.aired) notFound();
  return { a, n: Number(n) };
});
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const { a, n } = await load(p.slug, p.n);
  return { title: n ? `${a.title}, episodio ${n}` : `${a.title}, senza spoiler`, robots: n ? { index: false } : undefined };
}

export default async function Page({ params, searchParams }: Props) {
  const p = await params;
  const { a, n } = await load(p.slug, p.n);
  const user = await currentUser();
  const talk = await discussion(a, n, user, (await searchParams).scopri === '1');
  const can = n <= talk.progress;
  return (
    <div className="wrap page narrow">
      <p><Link className="link" href={animeUrl(a)}>{a.title}</Link></p>
      <h1 style={{ marginBottom: 20 }}>{n ? `Episodio ${n}` : 'Senza spoiler'}</h1>
      {!n && <p>Qui si parla della serie in generale. Per i dettagli di trama usa la discussione dell'episodio.</p>}
      {talk.covered ? (
        <div className="shield"><ShieldCheck size={30} aria-hidden /><h2 style={{ margin: '10px 0' }}>Non sei ancora arrivato qui</h2>
          <p>{talk.total ? `${count(talk.total, 'commento aspetta', 'commenti aspettano')} che tu abbia visto l'episodio ${n}.` : `Nessuno ha ancora commentato l'episodio ${n}.`}{user ? ` Ora sei all'episodio ${talk.progress}.` : ''}</p>
          <div className="row">{user ? <MarkEpisode main animeId={a.id} episode={n} /> : <Link className="btn go" href={`/accedi?da=${episodeUrl(a, n)}`}>Accedi per segnarlo</Link>}{talk.total > 0 && <Link className="btn" href={`${episodeUrl(a, n)}?scopri=1`} prefetch={false}>Mostra lo stesso gli spoiler</Link>}</div>
          {user && n - talk.progress > 1 && <p className="sm mut" style={{ margin: '14px 0 0' }}>Segnando questo episodio risulteranno visti anche i precedenti.</p>}</div>
      ) : <>
        {user && can ? <PostForm animeId={a.id} episode={n} /> : !user ? <p><Link className="link" href={`/accedi?da=${episodeUrl(a, n)}`}>Accedi</Link> per partecipare.</p> : <p>Segna l'episodio {n} per partecipare.</p>}
        <Thread posts={talk.posts} animeId={a.id} episode={n} can={!!user && can} signed={!!user} />
      </>}
      {n > 0 && <nav className="row between" aria-label="Episodi" style={{ marginTop: 34 }}>{n > 1 ? <Link className="btn" href={episodeUrl(a, n - 1)}>Episodio {n - 1}</Link> : <span />}{n < a.aired && <Link className="btn" href={episodeUrl(a, n + 1)}>Episodio {n + 1}</Link>}</nav>}
    </div>
  );
}

function Thread({ posts, animeId, episode, can, signed }: { posts: Post[]; animeId: number; episode: number; can: boolean; signed: boolean }) {
  const roots = posts.filter((p) => !p.parentId).reverse();
  if (!roots.length) return <p style={{ marginTop: 20 }}>Ancora nessun commento. Il primo può essere il tuo.</p>;
  const show = (p: Post) => (
    <Message key={p.id} author={p.author} when={p.createdAt} actions={p.body !== null ? <PostActions id={p.id} animeId={animeId} episode={episode} mine={p.mine} canReply={can} canReport={signed} /> : undefined} replies={p.parentId ? undefined : posts.filter((r) => r.parentId === p.id).map(show)}>
      {p.body !== null ? <p>{p.body}</p> : <p className="mut">Commento non disponibile.</p>}
    </Message>
  );
  return <div>{roots.map(show)}</div>;
}
