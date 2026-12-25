import { ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { animeUrl, episodeUrl, Message } from '@/components/cards';
import { count } from '@/lib/labels';
import { latestReviews, safeFeed, shielded } from '@/server/community';
import { currentUser } from '@/server/session';

export const metadata: Metadata = { title: 'Community', description: 'Discussioni e recensioni sugli anime, senza spoiler.' };
export default async function Page() {
  const user = await currentUser();
  const [posts, reviews, hidden] = await Promise.all([safeFeed(user, 25), latestReviews(6), user ? shielded(user) : 0]);
  return (
    <div className="wrap page"><h1 style={{ marginBottom: 12 }}>Community</h1><p>{user ? 'Vedi solo le discussioni sugli episodi che hai già segnato.' : 'Vedi solo le discussioni senza spoiler. Accedi per leggere quelle degli episodi che hai visto.'}</p>
      {hidden > 0 && <div className="shield line" style={{ marginTop: 18 }}><ShieldCheck size={22} aria-hidden /><span>{count(hidden, 'commento coperto', 'commenti coperti')} nelle serie che stai guardando.</span></div>}
      <div className="two" style={{ marginTop: 30 }}>
        <section><div className="head"><h2>Ultimi commenti</h2></div>{posts.length ? posts.map((p) => <Message key={p.id} author={p.author} when={p.createdAt}><p>{p.body}</p><Link className="link sm" href={episodeUrl(p.anime, p.episode)}>{p.anime.title}, {p.episode ? `episodio ${p.episode}` : 'senza spoiler'}</Link></Message>) : <p>Ancora nessun commento da mostrare.</p>}</section>
        <section><div className="head"><h2>Ultime recensioni</h2></div>{reviews.length ? reviews.map((r) => <Message key={r.id} author={r.author} when={r.createdAt} meta={r.rating ? <span className="sm mut">Voto {r.rating}</span> : undefined}><p>{r.body.length > 220 ? `${r.body.slice(0, 220)}…` : r.body}</p><Link className="link sm" href={animeUrl(r.anime)}>{r.anime.title}</Link></Message>) : <p>Ancora nessuna recensione.</p>}</section>
      </div></div>
  );
}
