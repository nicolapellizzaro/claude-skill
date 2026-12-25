import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Backdrop, Poster } from '@/components/art';
import { animeUrl, Card, episodeUrl, Message } from '@/components/cards';
import { AddToList, Dismiss, MarkEpisode } from '@/components/library-controls';
import type { Anime, User } from '@/db/schema';
import { airDay, count } from '@/lib/labels';
import { bySlug, thisWeek, trending } from '@/server/catalog';
import { safeFeed, shielded } from '@/server/community';
import { shelf, suggestions } from '@/server/library';
import { currentUser } from '@/server/session';

export default async function Home() {
  const user = await currentUser();
  return user ? <Mine user={user} /> : <Landing />;
}

async function Landing() {
  const top = await trending(10);
  const cover = (await bySlug('linea-9-per-il-mare')) ?? top[0];
  return <>
    <div className="hero">{cover && <Backdrop show={cover} />}<div className="wrap"><div className="in">
      <h1>Il tuo diario anime, senza spoiler</h1>
      <p>Segna gli episodi che guardi, scopri il prossimo anime e parlane solo fin dove sei arrivato.</p>
      <div className="row"><Link className="btn go" href="/iscriviti">Crea il tuo diario</Link><Link className="btn" href="/esplora">Esplora il catalogo</Link></div>
    </div></div></div>
    <div className="wrap page">
      <div className="head"><h2>I più seguiti</h2><Link className="link" href="/esplora">Vedi tutti</Link></div>
      <div className="rail">{top.slice(0, 5).map((a) => <Card key={a.id} show={a} eager />)}</div>
      <section className="block"><div className="shield"><h2 style={{ marginBottom: 10 }}>Le discussioni aspettano te</h2>
        <p style={{ margin: 0 }}>Ogni commento è legato a un episodio. Se non l'hai ancora visto, il testo resta coperto finché non lo segni.</p></div></section>
      <section className="block"><div className="head"><h2>Da scoprire</h2></div><div className="rail">{top.slice(5).map((a) => <Card key={a.id} show={a} />)}</div></section>
    </div>
  </>;
}

async function Mine({ user }: { user: User }) {
  const [watching, picks, week, talk, hidden] = await Promise.all([
    shelf(user.id, { status: 'in_visione', limit: 12 }), suggestions(user.id), thisWeek(), safeFeed(user, 4), shielded(user),
  ]);
  const ready = watching.filter((w) => w.entry.progress < w.anime.aired);
  const main = ready[0];
  const others = watching.filter((w) => w !== main);
  const first = picks[0];
  return <>
    {main ? (
      <div className="hero"><Backdrop show={main.anime} /><div className="wrap"><div className="in">
        <h1><Link href={animeUrl(main.anime)} style={{ textDecoration: 'none' }}>{main.anime.title}</Link></h1>
        <p style={{ marginBottom: 12 }}>Sei all'episodio {main.entry.progress} di {main.anime.episodes}.{main.anime.minutes ? ` Il prossimo dura circa ${main.anime.minutes} minuti.` : ''}</p>
        <div className="bar" aria-hidden="true"><i style={{ width: `${(main.entry.progress / main.anime.episodes) * 100}%` }} /></div>
        <div className="row"><MarkEpisode main animeId={main.anime.id} episode={main.entry.progress + 1} />{main.entry.progress > 0 && <Link className="btn" href={episodeUrl(main.anime, main.entry.progress)}>Parla dell'episodio {main.entry.progress}</Link>}</div>
      </div></div></div>
    ) : first ? (
      <div className="hero"><Backdrop show={first.anime} /><div className="wrap"><div className="in"><h1><Link href={animeUrl(first.anime)} style={{ textDecoration: 'none' }}>{first.anime.title}</Link></h1><p>{first.reason}. {watching.length ? 'Con le serie in corso sei in pari.' : 'Inizia da qui.'}</p><AddToList animeId={first.anime.id} /></div></div></div>
    ) : <div className="wrap empty"><h1>Il tuo diario è vuoto</h1><p>Scegli un anime e segna il primo episodio.</p><Link className="btn go" href="/esplora">Esplora il catalogo</Link></div>}
    <div className="wrap" style={{ paddingBottom: 64 }}>
      {others.length > 0 && <section className="block"><div className="head"><h2>Stai guardando anche</h2><Link className="link" href="/libreria">La tua libreria</Link></div>
        {others.slice(0, 4).map(({ anime: a, entry }) => <Row key={a.id} a={a} progress={entry.progress} />)}</section>}
      {picks.length > 0 && <section className="block"><div className="head"><h2>Il prossimo, forse</h2></div><div className="rail">{picks.map((p) => <Card key={p.anime.id} show={p.anime} note={p.reason}><Dismiss animeId={p.anime.id} title={p.anime.title} /></Card>)}</div></section>}
      <section className="block two">
        <div><div className="head"><h2>Puoi leggerli tranquillamente</h2><Link className="link" href="/community">Community</Link></div>
          {hidden > 0 && <div className="shield line"><ShieldCheck size={22} aria-hidden /><span>{count(hidden, 'commento parla', 'commenti parlano')} di episodi che non hai ancora visto. {hidden === 1 ? 'Lo teniamo coperto.' : 'Li teniamo coperti.'}</span></div>}
          {talk.length ? talk.map((p) => <Message key={p.id} author={p.author} when={p.createdAt}><p>{p.body}</p><Link className="link sm" href={episodeUrl(p.anime, p.episode)}>{p.anime.title}, {p.episode ? `episodio ${p.episode}` : 'senza spoiler'}</Link></Message>) : <p>Non c'è ancora nessuna discussione per gli episodi che hai visto.</p>}</div>
        <div><div className="head"><h2>Questa settimana</h2></div>
          {week.length ? <ul>{week.map((a) => <li key={a.id} style={{ borderTop: '1px solid var(--riga)', padding: '12px 0' }}><Link href={animeUrl(a)} style={{ textDecoration: 'none', fontWeight: 600 }}>{a.title}</Link><div className="sm mut">Episodio {a.aired + 1}, {airDay(a.nextEpisodeOn!)}</div></li>)}</ul> : <p>Nessuna uscita prevista nei prossimi sette giorni.</p>}</div>
      </section>
    </div>
  </>;
}

function Row({ a, progress }: { a: Anime; progress: number }) {
  return <div className="item"><Link href={animeUrl(a)} tabIndex={-1} aria-hidden="true"><Poster show={a} /></Link><div><h3><Link href={animeUrl(a)}>{a.title}</Link></h3><div className="sm mut">Episodio {progress} di {a.episodes}</div><div className="bar" aria-hidden="true"><i style={{ width: `${(progress / a.episodes) * 100}%` }} /></div></div>{progress < a.aired ? <MarkEpisode animeId={a.id} episode={progress + 1} /> : <span className="sm mut">Sei in pari</span>}</div>;
}
