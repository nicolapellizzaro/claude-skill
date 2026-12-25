'use client';
import { Check, Heart, Minus, Plus, Star, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { ListStatus } from '@/db/schema';
import { STATUS_ONE } from '@/lib/labels';
import { Err, useSend } from './client';

export function MarkEpisode({ animeId, episode, main = false }: { animeId: number; episode: number; main?: boolean }) {
  const { send, busy, error } = useSend();
  return (
    <div>
      <button className={`btn ${main ? 'go' : ''}`} disabled={busy} onClick={() => send('PUT', `/api/library/${animeId}`, { progress: episode }, { done: `Episodio ${episode} segnato` })}>
        <Check size={18} aria-hidden />Segna episodio {episode}
      </button>
      <Err>{error}</Err>
    </div>
  );
}
export function AddToList({ animeId }: { animeId: number }) {
  const { send, busy, error } = useSend();
  return <div><button className="btn go" disabled={busy} onClick={() => send('PUT', `/api/library/${animeId}`, { status: 'da_vedere' }, { done: 'Aggiunto a Da vedere' })}><Plus size={18} aria-hidden />Da vedere</button><Err>{error}</Err></div>;
}
export function Dismiss({ animeId, title }: { animeId: number; title: string }) {
  const { send, busy } = useSend();
  return <button className="btn icon skip-it" disabled={busy} aria-label={`Non mi interessa: ${title}`} title="Non mi interessa" onClick={() => send('POST', '/api/recommendations/dismiss', { animeId }, { done: 'Non te lo proporremo più' })}><X size={18} aria-hidden /></button>;
}

type Entry = { status: ListStatus; progress: number; rating: number | null; favorite: boolean } | null;
export function LibraryPanel({ animeId, entry, aired, episodes, ended }: { animeId: number; entry: Entry; aired: number; episodes: number; ended: boolean }) {
  const { send, busy, error } = useSend();
  const [confirm, setConfirm] = useState(false);
  const url = `/api/library/${animeId}`;
  const put = (body: object, done: string) => send('PUT', url, body, { done });
  const last = ended ? episodes : aired;
  const progress = entry?.progress ?? 0;
  if (!entry) {
    return (
      <div className="stack">
        <button className="btn go" style={{ width: '100%' }} disabled={busy} onClick={() => put({ status: 'da_vedere' }, 'Aggiunto alla libreria')}><Plus size={18} aria-hidden />Aggiungi alla libreria</button>
        {last > 0 && <button className="btn" style={{ width: '100%' }} disabled={busy} onClick={() => put({ progress: 1 }, 'Episodio 1 segnato')}><Check size={18} aria-hidden />Ho visto il primo episodio</button>}
        <Err>{error}</Err>
      </div>
    );
  }
  return (
    <div className="stack" aria-busy={busy}>
      <div className="field">
        <label htmlFor="stato">Stato</label>
        <select id="stato" value={entry.status} disabled={busy} onChange={(e) => put({ status: e.target.value }, 'Stato aggiornato')}>
          {(Object.keys(STATUS_ONE) as ListStatus[]).map((s) => <option key={s} value={s} disabled={s === 'completato' && !ended}>{STATUS_ONE[s]}</option>)}
        </select>
      </div>
      {last > 0 && (
        <div className="field">
          <span id="avanzamento">Episodi visti</span>
          <div className="step" role="group" aria-labelledby="avanzamento">
            <button className="btn icon" aria-label="Togli un episodio" disabled={busy || progress === 0} onClick={() => put({ progress: progress - 1 }, 'Avanzamento aggiornato')}><Minus size={18} aria-hidden /></button>
            <b>{progress} di {episodes}</b>
            <button className="btn icon go" aria-label={`Segna episodio ${progress + 1}`} disabled={busy || progress >= last} onClick={() => put({ progress: progress + 1 }, `Episodio ${progress + 1} segnato`)}><Plus size={18} aria-hidden /></button>
          </div>
        </div>
      )}
      <div className="field">
        <label htmlFor="voto">Il tuo voto</label>
        <select id="voto" value={entry.rating ?? ''} disabled={busy || progress === 0} onChange={(e) => put({ rating: e.target.value ? Number(e.target.value) : null }, 'Voto salvato')}>
          <option value="">{progress === 0 ? 'Segna prima un episodio' : 'Nessun voto'}</option>
          {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <div className="row">
        <button className={`btn ${entry.favorite ? 'on' : ''}`} aria-pressed={entry.favorite} disabled={busy} onClick={() => put({ favorite: !entry.favorite }, entry.favorite ? 'Tolto dai preferiti' : 'Aggiunto ai preferiti')}><Heart size={18} aria-hidden fill={entry.favorite ? 'currentColor' : 'none'} />Preferito</button>
        {!confirm && <button className="btn plain" onClick={() => setConfirm(true)}><Trash2 size={16} aria-hidden />Togli</button>}
      </div>
      {confirm && <div className="stack"><p className="sm" style={{ margin: 0 }}>Perderai avanzamento e voto di questa serie.</p><div className="row"><button className="btn bad" disabled={busy} onClick={() => send('DELETE', url, undefined, { done: 'Tolto dalla libreria' })}>Togli dalla libreria</button><button className="btn" onClick={() => setConfirm(false)}>Annulla</button></div></div>}
      <Err>{error}</Err>
    </div>
  );
}
export const Score = ({ value }: { value: string }) => <span className="row" style={{ gap: 5, display: 'inline-flex' }}><Star size={15} fill="currentColor" aria-hidden style={{ color: 'var(--luce)' }} />{value}</span>;
