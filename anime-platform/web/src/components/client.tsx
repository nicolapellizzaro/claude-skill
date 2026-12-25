'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

type Method = 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const NOTICE = 'avviso';
export const notify = (text: string) => window.dispatchEvent(new CustomEvent(NOTICE, { detail: text }));

/** Chiama un endpoint, blocca i doppi invii e tiene l'errore pronto da mostrare vicino al controllo. */
export function useSend() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const send = useCallback(async (method: Method, url: string, body?: unknown, o: { done?: string; go?: string } = {}) => {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
      if (!r.ok) {
        setError(((await r.json().catch(() => null)) as { error?: string } | null)?.error ?? 'Qualcosa non ha funzionato. Riprova.');
        return false;
      }
      if (o.done) notify(o.done);
      if (o.go) router.push(o.go);
      router.refresh();
      return true;
    } catch {
      setError('Connessione assente. Controlla la rete e riprova.');
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }, [router]);
  return { send, busy, error, setError };
}

export function Toaster() {
  const [text, setText] = useState('');
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const show = (e: Event) => {
      setText((e as CustomEvent<string>).detail);
      clearTimeout(t);
      t = setTimeout(() => setText(''), 4000);
    };
    window.addEventListener(NOTICE, show);
    return () => {
      window.removeEventListener(NOTICE, show);
      clearTimeout(t);
    };
  }, []);
  return <div className="toast" role="status" aria-live="polite">{text}</div>;
}
export const Err = ({ children, id }: { children: string; id?: string }) => (children ? <p className="err" role="alert" id={id}>{children}</p> : null);
