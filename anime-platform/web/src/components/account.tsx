'use client';
import { Check, Eye, EyeOff, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Avatar } from './avatar';
import { Err, useSend } from './client';

function Password({ id, auto, hint, invalid }: { id: string; auto: string; hint?: string; invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field"><label htmlFor={id}>Password</label>
      <div style={{ position: 'relative' }}><input id={id} name="password" type={show ? 'text' : 'password'} autoComplete={auto} required style={{ paddingRight: 52 }} aria-invalid={invalid} aria-describedby={hint ? `${id}-aiuto` : undefined} />
        <button type="button" className="btn icon plain" style={{ position: 'absolute', right: 0, top: 0 }} aria-label={show ? 'Nascondi password' : 'Mostra password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}</button></div>
      {hint && <small id={`${id}-aiuto`}>{hint}</small>}</div>
  );
}
export function AuthForm({ mode, back }: { mode: 'accedi' | 'iscriviti'; back: string }) {
  const { send, busy, error } = useSend();
  const join = mode === 'iscriviti';
  return (
    <form className="form" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const body = { email: f.get('email'), password: f.get('password'), ...(join && { username: f.get('username'), age: f.get('age') === 'on' }) };
      void send('POST', `/api/auth/${join ? 'register' : 'login'}`, body, { go: join ? '/benvenuto' : back });
    }}>
      {join && <div className="field"><label htmlFor="username">Nome utente</label><input id="username" name="username" autoComplete="username" autoCapitalize="none" required minLength={3} maxLength={20} pattern="[a-zA-Z0-9_]+" aria-describedby="aiuto-nome" /><small id="aiuto-nome">Da 3 a 20 lettere, numeri o trattini bassi. Lo vedranno tutti.</small></div>}
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!error && !join} /></div>
      <Password id="password" auto={join ? 'new-password' : 'current-password'} hint={join ? 'Almeno 10 caratteri.' : undefined} invalid={!!error && !join} />
      {join && <label className="check"><input type="checkbox" name="age" required />Ho almeno 14 anni</label>}
      <Err>{error}</Err>
      <button className="btn go" disabled={busy}>{busy ? 'Un momento…' : join ? 'Crea il mio account' : 'Accedi'}</button>
    </form>
  );
}
export function Logout() {
  const { send, busy } = useSend();
  return <button className="btn" disabled={busy} onClick={() => send('POST', '/api/auth/logout', undefined, { go: '/' })}><LogOut size={18} aria-hidden />Esci</button>;
}

type Choice = { id: number; title: string; poster: ReactNode };
/** La ricerca cambia l'indirizzo: i risultati arrivano dal server, le scelte restano qui. */
export function WelcomePicker({ choices, q }: { choices: Choice[]; q: string }) {
  const router = useRouter();
  const { send, busy, error } = useSend();
  const [text, setText] = useState(q);
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const ids = Object.keys(chosen).map(Number);
  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => router.replace(text ? `/benvenuto?q=${encodeURIComponent(text)}` : '/benvenuto', { scroll: false }), 300);
    return () => clearTimeout(t);
  }, [text, q, router]);
  const toggle = (c: Choice) => setChosen(({ [c.id]: had, ...rest }) => (had !== undefined || ids.length >= 10 ? rest : { ...rest, [c.id]: c.title }));
  return <>
    <div className="field" style={{ maxWidth: 420, margin: '20px 0' }}><label htmlFor="cerca-amati">Cerca un titolo</label><input id="cerca-amati" type="search" value={text} onChange={(e) => setText(e.target.value)} /></div>
    {choices.length === 0 && <p>Nessun anime con questo titolo.</p>}
    <div className="pick">{choices.map((c) => <button key={c.id} type="button" aria-pressed={c.id in chosen} onClick={() => toggle(c)}>{c.poster}{c.id in chosen && <span className="tick"><Check size={18} aria-hidden /></span>}<strong>{c.title}</strong></button>)}</div>
    <div className="sticky row between"><div><strong aria-live="polite">{ids.length < 3 ? `Scelti ${ids.length} di 3` : `Hai scelto ${ids.length} anime`}</strong><Err>{error}</Err></div>
      <button className="btn go" disabled={busy || ids.length < 3} style={ids.length < 3 ? { cursor: 'default' } : undefined} onClick={() => send('POST', '/api/welcome', { ids }, { go: '/' })}>Vedi i miei consigli</button></div>
  </>;
}

export function SettingsForm({ user }: { user: { username: string; bio: string; avatar: number; isPublic: boolean } }) {
  const { send, busy, error } = useSend();
  const [avatar, setAvatar] = useState(user.avatar);
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void send('PATCH', '/api/me', { bio: f.get('bio'), avatar, isPublic: f.get('public') === 'on' }, { done: 'Profilo salvato' }); }}>
      <div className="field" role="group" aria-labelledby="avatar-t"><span id="avatar-t">Avatar</span><div className="row">{[0, 1, 2, 3, 4, 5].map((i) => <button key={i} type="button" className={`btn icon ${avatar === i ? 'on' : 'plain'}`} style={{ width: 56, height: 56 }} aria-pressed={avatar === i} aria-label={`Avatar ${i + 1}`} onClick={() => setAvatar(i)}><Avatar n={i} /></button>)}</div></div>
      <div className="field"><label htmlFor="bio">Presentazione</label><textarea id="bio" name="bio" defaultValue={user.bio} maxLength={280} /></div>
      <label className="check"><input type="checkbox" name="public" defaultChecked={user.isPublic} />Profilo pubblico: chiunque può vedere statistiche, preferiti e recensioni</label>
      <Err>{error}</Err><div><button className="btn go" disabled={busy}>Salva</button></div>
    </form>
  );
}
export function DeleteAccount() {
  const { send, busy, error } = useSend();
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); void send('DELETE', '/api/me', { password: new FormData(e.currentTarget).get('password') }, { done: 'Account cancellato', go: '/' }); }}>
      <p style={{ margin: 0 }}>Cancelliamo subito liste, voti, recensioni e commenti. Non si può annullare.</p>
      <Password id="password-cancella" auto="current-password" invalid={!!error} /><Err>{error}</Err><div><button className="btn bad" disabled={busy}>Cancella il mio account</button></div>
    </form>
  );
}
