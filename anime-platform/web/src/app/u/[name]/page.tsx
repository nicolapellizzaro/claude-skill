import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Logout } from '@/components/account';
import { Avatar } from '@/components/avatar';
import { animeUrl, Card } from '@/components/cards';
import { count, score, shortDate } from '@/lib/labels';
import { reviewsBy } from '@/server/community';
import { shelf, shelfCounts, stats } from '@/server/library';
import { byUsername } from '@/server/people';
import { currentUser } from '@/server/session';

type Props = { params: Promise<{ name: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await params).name, robots: { index: false } };
}
export default async function Page({ params }: Props) {
  const [person, me] = await Promise.all([byUsername((await params).name), currentUser()]);
  if (!person) notFound();
  const mine = me?.id === person.id;
  const head = <div className="row" style={{ gap: 18 }}><Avatar n={person.avatar} /><div style={{ flex: 1 }}><h1>{person.username}</h1><div className="mut sm">Nel diario dal {shortDate(person.createdAt)}</div></div>{mine && <><Link className="btn" href="/impostazioni">Impostazioni</Link><Logout /></>}</div>;
  if (!person.isPublic && !mine) return <div className="wrap page">{head}<div className="empty"><h2>Profilo privato</h2><p>Questa persona ha scelto di non mostrare le proprie liste.</p></div></div>;
  const [s, c, fav, reviews] = await Promise.all([stats(person.id), shelfCounts(person.id), shelf(person.id, { favorite: true, limit: 5 }), reviewsBy(person.id)]);
  const top = Math.max(1, ...s.genres.map((g) => g.n));
  return (
    <div className="wrap page">{head}{person.bio && <p style={{ marginTop: 18 }}>{person.bio}</p>}
      <div className="nums"><div><b>{s.episodes.toLocaleString('it-IT')}</b>episodi visti</div><div><b>{s.hours.toLocaleString('it-IT')}</b>ore di visione</div><div><b>{c.completato ?? 0}</b>serie completate</div><div><b>{s.average === null ? '—' : score(s.average)}</b>{s.average === null ? 'ancora nessun voto' : 'voto medio'}</div></div>
      <div className="two">
        <section><div className="head"><h2>Preferiti</h2></div>{fav.length ? <div className="rail">{fav.map((f) => <Card key={f.anime.id} show={f.anime} />)}</div> : <p>Nessun preferito, per ora.</p>}</section>
        <section><div className="head"><h2>Generi più visti</h2></div>{s.genres.length ? <ul className="stack">{s.genres.map((g) => <li key={g.genre}><div className="row between"><span>{g.genre}</span><span className="mut sm">{g.n}</span></div><div className="bar" style={{ maxWidth: 'none', margin: '6px 0 0' }} aria-hidden="true"><i style={{ width: `${(g.n / top) * 100}%` }} /></div></li>)}</ul> : <p>Compariranno dopo il primo episodio segnato.</p>}</section>
      </div>
      <section className="block"><div className="head"><h2>Recensioni</h2></div>{reviews.length ? reviews.map((r) => <article key={r.id} style={{ borderTop: '1px solid var(--riga)', padding: '18px 0' }}><h3><Link href={animeUrl(r.anime)}>{r.anime.title}</Link></h3><div className="sm mut">{shortDate(r.createdAt)}, dopo {count(r.episodesSeen, 'episodio', 'episodi')}</div><p style={{ whiteSpace: 'pre-wrap', margin: '8px 0 0' }}>{r.spoiler && !mine ? 'Contiene spoiler: leggila dalla scheda.' : r.body}</p></article>) : <p>Nessuna recensione, per ora.</p>}</section>
    </div>
  );
}
