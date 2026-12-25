'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="wrap page"><div className="empty"><h1 style={{ marginBottom: 12 }}>Qualcosa non ha funzionato</h1><p>Il problema è nostro. Riprova tra un momento.</p><button className="btn go" onClick={reset}>Riprova</button></div></div>;
}
