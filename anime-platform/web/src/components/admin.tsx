'use client';
import type { Anime, User } from '@/db/schema';
import { AIRING } from '@/lib/labels';
import { Err, useSend } from './client';

export function Decision({ target }: { target: { postId: string } | { reviewId: string } }) {
  const { send, busy, error } = useSend();
  const go = (remove: boolean) => send('POST', '/api/admin/reports', { ...target, remove }, { done: remove ? 'Contenuto rimosso' : 'Contenuto mantenuto' });
  return <div className="row"><button className="btn bad" disabled={busy} onClick={() => go(true)}>Rimuovi</button><button className="btn" disabled={busy} onClick={() => go(false)}>Mantieni</button><Err>{error}</Err></div>;
}
const ROLE: Record<User['role'], string> = { user: 'Utente', moderator: 'Moderatore', admin: 'Amministratore' };
export function PersonControls({ id, name, role, suspended }: { id: string; name: string; role: User['role']; suspended: boolean }) {
  const { send, busy, error } = useSend();
  const url = `/api/admin/users/${id}`;
  return <div className="row"><select aria-label={`Ruolo di ${name}`} style={{ width: 'auto' }} value={role} disabled={busy} onChange={(e) => send('PATCH', url, { role: e.target.value }, { done: 'Ruolo aggiornato' })}>{Object.entries(ROLE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
    <button className={`btn ${suspended ? '' : 'bad'}`} disabled={busy} onClick={() => send('PATCH', url, { suspended: !suspended }, { done: suspended ? 'Account riattivato' : 'Account sospeso' })}>{suspended ? 'Riattiva' : 'Sospendi'}</button><Err>{error}</Err></div>;
}
export function AnimeForm({ show }: { show: Anime }) {
  const { send, busy, error } = useSend();
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); void send('PATCH', `/api/admin/anime/${show.id}`, Object.fromEntries(new FormData(e.currentTarget)), { done: 'Scheda salvata' }); }}>
      {([['title', 'Titolo'], ['studio', 'Studio'], ['author', 'Autore']] as const).map(([k, l]) => <div className="field" key={k}><label htmlFor={k}>{l}</label><input id={k} name={k} defaultValue={show[k] ?? ''} required={k === 'title'} /></div>)}
      <div className="field"><label htmlFor="airing">Stato</label><select id="airing" name="airing" defaultValue={show.airing}>{Object.entries(AIRING).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="field"><label htmlFor="overview">Trama</label><textarea id="overview" name="overview" defaultValue={show.overview} rows={7} /></div>
      <Err>{error}</Err><div><button className="btn go" disabled={busy}>Salva la scheda</button></div>
    </form>
  );
}
