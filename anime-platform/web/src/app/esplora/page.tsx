import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, lengthOf } from '@/components/cards';
import { Score } from '@/components/library-controls';
import { count, score, SEASONS } from '@/lib/labels';
import { facets, parseFilters, search, SORTS } from '@/server/catalog';

export const metadata: Metadata = { title: 'Esplora il catalogo', description: 'Cerca gli anime per genere, anno, stagione, studio e voto.' };
type Params = Record<string, string | string[] | undefined>;
export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  const f = parseFilters(await searchParams);
  const [{ items, total, pages }, x] = await Promise.all([search(f), facets()]);
  const url = (pagina: number) => `/esplora?${new URLSearchParams(Object.entries({ ...f, pagina }).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)]))}`;
  const active = [f.q, f.genere, f.anno, f.stagione, f.studio, f.voto].some(Boolean);
  const Pick = ({ name, label, all, options }: { name: keyof typeof f; label: string; all?: string; options: [string | number, string | number][] }) => (
    <div className="field"><label htmlFor={`f-${name}`}>{label}</label><select id={`f-${name}`} name={name} defaultValue={f[name] ?? ''}>{all && <option value="">{all}</option>}{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
  );
  const same = <T extends string | number>(v: T[]): [T, T][] => v.map((o) => [o, o]);
  return (
    <div className="wrap page"><h1>Esplora</h1>
      <form className="filters" action="/esplora" key={JSON.stringify(f)}>
        <div className="field q"><label htmlFor="f-q">Titolo italiano, internazionale o originale</label><input id="f-q" type="search" name="q" defaultValue={f.q} /></div>
        <Pick name="genere" label="Genere" all="Tutti" options={same(x.genres)} /><Pick name="anno" label="Anno" all="Tutti" options={same(x.years)} />
        <Pick name="stagione" label="Stagione" all="Tutte" options={Object.entries(SEASONS)} /><Pick name="studio" label="Studio" all="Tutti" options={same(x.studios)} />
        <Pick name="voto" label="Voto medio" all="Qualsiasi" options={[9, 8, 7, 6].map((n) => [n, `Da ${n} in su`])} /><Pick name="ordina" label="Ordina per" options={Object.entries(SORTS)} />
        <button className="btn go">Mostra</button>
      </form>
      <p className="row between" style={{ maxWidth: 'none' }}><strong role="status">{count(total, 'anime', 'anime')}</strong>{active && <Link className="link" href="/esplora">Togli i filtri</Link>}</p>
      {items.length ? <div className="grid">{items.map((a) => <Card key={a.id} show={a} note={<>{a.year ?? 'Data da definire'}, {lengthOf(a)}{a.average !== null && <><br /><Score value={score(a.average)} /></>}</>} />)}</div>
        : <div className="empty"><h2>Nessun anime con questi filtri</h2><p>Prova a togliere un filtro o a cercare il titolo originale.</p></div>}
      {pages > 1 && <nav className="row between" aria-label="Pagine" style={{ marginTop: 34 }}>{f.pagina > 1 ? <Link className="btn" href={url(f.pagina - 1)}>Precedente</Link> : <span />}<span>Pagina {f.pagina} di {pages}</span>{f.pagina < pages ? <Link className="btn" href={url(f.pagina + 1)}>Successiva</Link> : <span />}</nav>}
    </div>
  );
}
