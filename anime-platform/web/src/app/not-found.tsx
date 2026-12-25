import Link from 'next/link';

export default function NotFound() {
  return <div className="wrap page"><div className="empty"><h1 style={{ marginBottom: 12 }}>Questa fermata non esiste</h1><p>La pagina è stata spostata o l'indirizzo non è corretto.</p><Link className="btn go" href="/esplora">Esplora il catalogo</Link></div></div>;
}
