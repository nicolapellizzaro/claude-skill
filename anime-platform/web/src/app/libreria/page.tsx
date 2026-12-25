import { Heart } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Poster } from '@/components/art';
import { animeUrl } from '@/components/cards';
import { MarkEpisode } from '@/components/library-controls';
import type { ListStatus } from '@/db/schema';
import { ago, STATUS } from '@/lib/labels';
import { history, shelf, shelfCounts } from '@/server/library';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'La tua libreria', robots: { index: false } };
const EMPTY: Record<ListStatus, string> = { in_visione: 'Segna il primo episodio di una serie e la troverai qui.', da_vedere: 'Salva qui gli anime che ti incuriosiscono.', completato: "Quando finisci una serie, arriva qui da sola.", abbandonato: 'Nessuna serie lasciata a metà.' };
export default async function Page({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  const user = await requireUser('/libreria');
  const { vista = 'in_visione' } = await searchParams;
  const status = Object.hasOwn(STATUS, vista) ? (vista as ListStatus) : null;
  const view = status ?? (vista === 'preferiti' || vista === 'cronologia' ? vista : 'in_visione');
  const [counts, items, log] = await Promise.all([
    shelfCounts(user.id),
    view === 'cronologia' ? [] : shelf(user.id, view === 'preferiti' ? { favorite: true } : { status: view as ListStatus }),
    view === 'cronologia' ? history(user.id) : [],
  ]);
  const tabs: [string, string][] = [...(Object.keys(STATUS) as ListStatus[]).map((s) => [s, `${STATUS[s]} (${counts[s] ?? 0})`] as [string, string]), ['preferiti', 'Preferiti'], ['cronologia', 'Cronologia']];
  return (
    <div className="wrap page"><h1>La tua libreria</h1>
      <nav className="subtabs" aria-label="Liste">{tabs.map(([k, l]) => <Link key={k} href={`/libreria?vista=${k}`} aria-current={k === view ? 'page' : undefined}>{l}</Link>)}</nav>
      {view === 'cronologia' ? (log.length ? <ul>{log.map((l) => <li key={`${l.anime.id}-${l.episode}`} className="row between" style={{ padding: '12px 0', borderTop: '1px solid var(--riga)' }}><Link href={animeUrl(l.anime)} style={{ textDecoration: 'none' }}><b>{l.anime.title}</b>, episodio {l.episode}</Link><time className="sm mut" dateTime={l.watchedAt.toISOString()}>{ago(l.watchedAt)}</time></li>)}</ul> : <Empty text="Gli episodi che segni compariranno qui in ordine di data." />)
        : items.length ? items.map(({ anime: a, entry: e }) => (
          <div className="item" key={a.id}><Link href={animeUrl(a)} tabIndex={-1} aria-hidden="true"><Poster show={a} /></Link>
            <div><h3><Link href={animeUrl(a)}>{a.title}</Link> {e.favorite && <Heart size={15} fill="currentColor" style={{ color: 'var(--luce)' }} aria-label="Preferito" />}</h3><div className="sm mut">Episodio {e.progress} di {a.episodes}{e.rating ? `, voto ${e.rating}` : ''}{view === 'preferiti' ? `, ${STATUS[e.status].toLowerCase()}` : ''}</div><div className="bar" aria-hidden="true"><i style={{ width: `${(e.progress / a.episodes) * 100}%` }} /></div></div>
            {e.status === 'in_visione' ? (e.progress < a.aired ? <MarkEpisode animeId={a.id} episode={e.progress + 1} /> : <span className="sm mut">Sei in pari</span>) : <span className="sm mut">{ago(e.updatedAt)}</span>}</div>
        )) : <Empty text={status ? EMPTY[status] : 'Tocca il cuore nella scheda di un anime per aggiungerlo ai preferiti.'} />}
    </div>
  );
}
const Empty = ({ text }: { text: string }) => <div className="empty"><h2>Ancora niente</h2><p>{text}</p><Link className="btn go" href="/esplora">Esplora il catalogo</Link></div>;
