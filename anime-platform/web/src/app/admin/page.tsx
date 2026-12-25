import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Decision, PersonControls } from '@/components/admin';
import { Avatar } from '@/components/avatar';
import { count, REASON, shortDate } from '@/lib/labels';
import { parseFilters, search } from '@/server/catalog';
import { openReports } from '@/server/community';
import { people } from '@/server/people';
import { requireUser } from '@/server/session';

type P = { vista?: string; q?: string };
export default async function Page({ searchParams }: { searchParams: Promise<P> }) {
  const user = await requireUser('/admin');
  if (user.role === 'user') notFound();
  const p = await searchParams;
  const boss = user.role === 'admin';
  const view = boss && (p.vista === 'utenti' || p.vista === 'schede') ? p.vista : 'segnalazioni';
  const q = typeof p.q === 'string' ? p.q : '';
  const tabs = [['segnalazioni', 'Segnalazioni'], ...(boss ? [['utenti', 'Utenti'], ['schede', 'Schede']] : [])] as [string, string][];
  return <><h1>Amministrazione</h1>
    <nav className="subtabs" aria-label="Sezioni">{tabs.map(([k, l]) => <Link key={k} href={`/admin?vista=${k}`} aria-current={k === view ? 'page' : undefined}>{l}</Link>)}</nav>
    {view !== 'segnalazioni' && <form className="row" style={{ marginBottom: 20 }} key={view}><input type="hidden" name="vista" value={view} /><input type="search" name="q" defaultValue={q} aria-label={view === 'utenti' ? 'Cerca un utente' : 'Cerca una scheda'} style={{ maxWidth: 340 }} /><button className="btn">Cerca</button></form>}
    {view === 'segnalazioni' ? <Reports /> : view === 'utenti' ? <People q={q} /> : <Shows q={q} />}</>;
}
async function Reports() {
  const list = await openReports();
  if (!list.length) return <div className="empty"><h2>Tutto in ordine</h2><p>Non ci sono segnalazioni da valutare.</p></div>;
  return list.map((r) => <article key={r.id} style={{ borderTop: '1px solid var(--riga)', padding: '20px 0' }}><h3>{r.anime.title}, {r.kind === 'post' ? (r.episode ? `episodio ${r.episode}` : 'senza spoiler') : 'recensione'}</h3><p className="sm mut">Scritto da {r.author.username}. {count(r.reasons.length, 'segnalazione', 'segnalazioni')}: {[...new Set(r.reasons)].map((x) => REASON[x].toLowerCase()).join(', ')}. {r.visibility === 'coperto' ? 'Già coperto in automatico.' : 'Ancora visibile.'}</p><p style={{ whiteSpace: 'pre-wrap' }}>{r.body}</p><Decision target={r.kind === 'post' ? { postId: r.id } : { reviewId: r.id }} /></article>);
}
async function People({ q }: { q: string }) {
  const list = await people(q);
  return list.length ? list.map((u) => <div className="item" key={u.id}><Avatar n={u.avatar} /><div><h3><Link href={`/u/${u.username}`}>{u.username}</Link></h3><div className="sm mut">Dal {shortDate(u.createdAt)}{u.suspended ? ', sospeso' : ''}</div></div><PersonControls id={u.id} name={u.username} role={u.role} suspended={u.suspended} /></div>) : <p>Nessun utente trovato.</p>;
}
async function Shows({ q }: { q: string }) {
  const { items } = await search(parseFilters({ q, ordina: 'titolo' }));
  return items.length ? <ul>{items.map((a) => <li key={a.id} className="row between" style={{ borderTop: '1px solid var(--riga)', padding: '10px 0' }}><span>{a.title} <span className="mut sm">{a.year}{a.edited ? ', corretta a mano' : ''}</span></span><Link className="btn" href={`/admin/anime/${a.slug}`}>Correggi</Link></li>)}</ul> : <p>Nessuna scheda trovata.</p>;
}
