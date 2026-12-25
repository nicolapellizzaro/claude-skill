import { EyeOff, Lock, MessageSquare } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Backdrop, Poster } from '@/components/art';
import { Card, episodeUrl, lengthOf, Message } from '@/components/cards';
import { LibraryPanel } from '@/components/library-controls';
import { ReportButton, ReviewForm } from '@/components/talk';
import { AIRING, airDay, count, RELATION, score, SEASONS } from '@/lib/labels';
import { MIN_VOTES } from '@/lib/rules';
import { bySlug, related } from '@/server/catalog';
import { counts, myReview, reviewsOf } from '@/server/community';
import { entryFor } from '@/server/library';
import { currentUser } from '@/server/session';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await bySlug((await params).slug);
  return a ? { title: a.title, description: a.overview.slice(0, 155), openGraph: { images: a.posterUrl ? [a.posterUrl] : [] } } : { title: 'Anime non trovato' };
}
const SHOWN = 36;

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const a = await bySlug(slug);
  if (!a) notFound();
  const user = await currentUser();
  const [entry, talk, links, reviews, mine] = await Promise.all([entryFor(user?.id, a.id), counts(a.id), related(a.id), reviewsOf(a, user), myReview(user?.id, a.id)]);
  const progress = entry?.progress ?? 0;
  const ended = a.airing === 'concluso' || a.airing === 'cancellato';
  // Con serie molto lunghe si mostra la zona in cui si trova la persona.
  const from = Math.max(1, Math.min(progress - SHOWN / 2, a.aired - SHOWN + 1));
  const list = Array.from({ length: Math.min(SHOWN, a.aired) }, (_, i) => from + i);
  const facts: [string, React.ReactNode][] = [
    ['Stato', AIRING[a.airing]], ['Durata', `${lengthOf(a)}${a.minutes && a.episodes > 1 ? ` da ${a.minutes} min` : ''}`],
    ...(a.seasons > 1 ? [['Stagioni', a.seasons] as [string, number]] : []),
    ['Uscita', [a.season && SEASONS[a.season], a.year].filter(Boolean).join(' ') || 'Da definire'],
    ...(a.studio ? [['Studio', <Link key="s" href={`/esplora?studio=${encodeURIComponent(a.studio)}`}>{a.studio}</Link>] as [string, React.ReactNode]] : []),
    ...(a.author ? [['Autore', a.author] as [string, string]] : []),
    ...(a.nextEpisodeOn ? [['Prossimo episodio', airDay(a.nextEpisodeOn)] as [string, string]] : []),
  ];
  return <>
    <div className="banner"><Backdrop show={a} /></div>
    <div className="wrap" style={{ paddingBottom: 64 }}>
      <div className="show">
        <Poster show={a} eager />
        <div className="title">
          <h1>{a.title}</h1>
          <p className="mut">{[...new Set([a.titleOriginal, a.titleInternational])].filter((t) => t && t !== a.title).map((t, i) => <span key={t}>{i > 0 && ', '}<span lang={t === a.titleOriginal ? 'ja' : 'en'}>{t}</span></span>)}</p>
          <div className="row">{a.average !== null ? <><span className="big" style={{ color: 'var(--luce)' }}>{score(a.average)}</span><span className="mut sm">su 10, {count(a.votes, 'voto', 'voti')}</span></> : <span className="mut">Ancora pochi voti: la media compare da {MIN_VOTES}.</span>}</div>
        </div>
        <div className="info">
          <p>{a.overview || 'Trama non ancora disponibile in italiano.'}</p>
          <div className="row">{a.genres.map((g) => <Link key={g} className="chip" href={`/esplora?genere=${encodeURIComponent(g)}`}>{g}</Link>)}</div>
          <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <h3>Dove guardarlo in Italia</h3>
          {a.providers.length ? <p>{a.providers.join(', ')}. <span className="mut sm">Disponibilità da JustWatch.</span> {a.providersUrl && <a className="link" href={a.providersUrl} rel="noreferrer">Apri i collegamenti</a>}</p> : <p className="mut">{a.source === 'demo' ? 'Opera inventata per la dimostrazione: nessuna piattaforma.' : 'Nessuna piattaforma segnalata al momento.'}</p>}
          {a.trailerUrl && <a className="btn" href={a.trailerUrl} rel="noreferrer">Guarda il trailer su YouTube</a>}
        </div>
        <aside className="panel" aria-label="La tua libreria"><h2>Nel tuo diario</h2>
          {user ? <LibraryPanel animeId={a.id} entry={entry} aired={a.aired} episodes={a.episodes} ended={ended} /> : <><p>Accedi per segnare gli episodi, votare e scrivere.</p><Link className="btn go" href={`/accedi?da=/anime/${a.slug}`}>Accedi</Link></>}</aside>
      </div>

      <section className="block"><div className="head"><h2>Discussioni</h2></div>
        <div className="row" style={{ marginBottom: 16 }}><Link className="btn" href={episodeUrl(a, 0)}><MessageSquare size={18} aria-hidden />Parlane senza spoiler ({talk.get(0) ?? 0})</Link></div>
        {a.aired === 0 ? <p>Le discussioni per episodio si apriranno dopo l'uscita.</p> : <>
          <div className="eps">{list.map((n) => { const seen = n <= progress; const c = talk.get(n) ?? 0; return <Link key={n} className={seen ? 'seen' : ''} href={episodeUrl(a, n)}>Ep. {n} <small>{seen ? <MessageSquare size={13} aria-hidden /> : <Lock size={13} aria-hidden />}{c}<span className="sr"> {c === 1 ? 'commento' : 'commenti'}, {seen ? 'visto' : 'non visto'}</span></small></Link>; })}</div>
          {a.aired > SHOWN && <form action={`/anime/${a.slug}/episodio`} className="row" style={{ marginTop: 16 }}><label htmlFor="vai">Vai all'episodio</label><input id="vai" name="n" type="number" min={1} max={a.aired} required style={{ width: 110 }} /><button className="btn">Apri</button></form>}</>}
      </section>

      {links.length > 0 && <section className="block"><div className="head"><h2>Collegati</h2></div><div className="rail">{links.map((l) => <Card key={l.anime.id} show={l.anime} note={`${RELATION[l.kind]}, ${l.anime.year ?? 'data da definire'}`} />)}</div></section>}

      <section className="block two"><div><div className="head"><h2>Recensioni</h2></div>
        {reviews.length === 0 && <p>Nessuna recensione, per ora.</p>}
        {reviews.map((r) => <Message key={r.id} author={r.author} when={r.createdAt} meta={<span className="sm mut">{r.rating ? `Voto ${r.rating}, ` : ''}dopo {count(r.episodesSeen, 'episodio', 'episodi')}{r.dropped ? ', abbandonato' : ''}</span>} actions={user && !r.mine ? <div style={{ marginLeft: -10 }}><ReportButton target={{ reviewId: r.id }} /></div> : undefined}>
          {r.body ? <p>{r.body}</p> : <p className="mut row" style={{ gap: 8 }}><EyeOff size={16} aria-hidden />Contiene spoiler: la vedrai dopo l'episodio {r.episodesSeen}.</p>}</Message>)}</div>
        {user && <div className="panel">{progress > 0 ? <ReviewForm key={mine?.id ?? 'nuova'} animeId={a.id} review={mine} /> : <p style={{ margin: 0 }}>Segna almeno un episodio per scrivere una recensione.</p>}</div>}</section>
    </div>
  </>;
}
