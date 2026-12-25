'use client';
import { Flag, Reply, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { REASON } from '@/lib/labels';
import { Err, useSend } from './client';

export function PostForm({ animeId, episode, parentId, onDone }: { animeId: number; episode: number; parentId?: string; onDone?: () => void }) {
  const { send, busy, error } = useSend();
  const [body, setBody] = useState('');
  const id = `testo-${parentId ?? 'nuovo'}`;
  return (
    <form className="form" style={{ gap: 12, margin: '12px 0' }} onSubmit={async (e) => {
      e.preventDefault();
      if (await send('POST', '/api/posts', { animeId, episode, parentId, body }, { done: 'Commento inviato' })) { setBody(''); onDone?.(); }
    }}>
      <div className="field"><label htmlFor={id}>{parentId ? 'La tua risposta' : 'Il tuo commento'}</label>
        <textarea id={id} value={body} maxLength={2000} onChange={(e) => setBody(e.target.value)} aria-invalid={!!error} /></div>
      <Err>{error}</Err>
      <div className="row"><button className="btn go" disabled={busy}>{busy ? 'Invio…' : 'Invia'}</button>{onDone && <button type="button" className="btn" onClick={onDone}>Annulla</button>}</div>
    </form>
  );
}

export function PostActions({ id, animeId, episode, mine, canReply, canReport }: { id: string; animeId: number; episode: number; mine: boolean; canReply: boolean; canReport: boolean }) {
  const [open, setOpen] = useState<'' | 'rispondi' | 'cancella'>('');
  const { send, busy, error } = useSend();
  return <>
    <div className="row" style={{ gap: 0, marginLeft: -10 }}>
      {canReply && <button className="btn plain" aria-expanded={open === 'rispondi'} onClick={() => setOpen(open === 'rispondi' ? '' : 'rispondi')}><Reply size={16} aria-hidden />Rispondi</button>}
      {mine && <button className="btn plain" aria-expanded={open === 'cancella'} onClick={() => setOpen('cancella')}><Trash2 size={16} aria-hidden />Cancella</button>}
      {!mine && canReport && <ReportButton target={{ postId: id }} />}
    </div>
    {open === 'rispondi' && <PostForm animeId={animeId} episode={episode} parentId={id} onDone={() => setOpen('')} />}
    {open === 'cancella' && <div className="row"><button className="btn bad" disabled={busy} onClick={() => send('DELETE', `/api/posts/${id}`, undefined, { done: 'Commento cancellato' })}>Cancella il commento</button><button className="btn" onClick={() => setOpen('')}>Annulla</button><Err>{error}</Err></div>}
  </>;
}

export function ReportButton({ target }: { target: { postId: string } | { reviewId: string } }) {
  const [state, setState] = useState<'chiuso' | 'aperto' | 'inviato'>('chiuso');
  const { send, busy, error } = useSend();
  if (state === 'inviato') return <span className="sm mut" style={{ padding: '10px' }}>Segnalazione inviata</span>;
  if (state === 'chiuso') return <button className="btn plain" onClick={() => setState('aperto')}><Flag size={16} aria-hidden />Segnala</button>;
  return (
    <form className="row" style={{ padding: 10 }} onSubmit={async (e) => {
      e.preventDefault();
      if (await send('POST', '/api/reports', { ...target, reason: new FormData(e.currentTarget).get('motivo') }, { done: 'Grazie, controlleremo' })) setState('inviato');
    }}>
      <select name="motivo" aria-label="Motivo della segnalazione" style={{ width: 'auto' }}>{Object.entries(REASON).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <button className="btn" disabled={busy}>Invia segnalazione</button><button type="button" className="btn plain" onClick={() => setState('chiuso')}>Annulla</button><Err>{error}</Err>
    </form>
  );
}

export function ReviewForm({ animeId, review }: { animeId: number; review: { body: string; spoiler: boolean } | null }) {
  const { send, busy, error } = useSend();
  const [body, setBody] = useState(review?.body ?? '');
  const [spoiler, setSpoiler] = useState(review?.spoiler ?? false);
  const [sure, setSure] = useState(false);
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); void send('PUT', `/api/reviews/${animeId}`, { body, spoiler }, { done: 'Recensione salvata' }); }}>
      <div className="field"><label htmlFor="recensione">La tua recensione</label><textarea id="recensione" value={body} maxLength={5000} onChange={(e) => setBody(e.target.value)} aria-invalid={!!error} aria-describedby="aiuto-recensione" /><small id="aiuto-recensione">Almeno 20 caratteri. Mostreremo quanti episodi hai visto.</small></div>
      <label className="check"><input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} />Contiene spoiler: coprila a chi è più indietro di me</label>
      <Err>{error}</Err>
      <div className="row"><button className="btn go" disabled={busy}>{review ? 'Salva le modifiche' : 'Pubblica la recensione'}</button>
        {review && (sure ? <button type="button" className="btn bad" disabled={busy} onClick={async () => { if (await send('DELETE', `/api/reviews/${animeId}`, undefined, { done: 'Recensione cancellata' })) { setBody(''); setSpoiler(false); setSure(false); } }}>Conferma cancellazione</button> : <button type="button" className="btn plain" onClick={() => setSure(true)}>Cancella</button>)}</div>
    </form>
  );
}
