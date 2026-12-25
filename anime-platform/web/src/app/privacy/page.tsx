import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Privacy' };
export default function Page() {
  return <div className="wrap page narrow"><h1 style={{ marginBottom: 20 }}>Privacy</h1>
    <p className="shield">Bozza tecnica. Prima della beta pubblica va completata con titolare, contatti e base giuridica, e rivista da un legale.</p>
    <h2 style={{ margin: '30px 0 12px' }}>Che cosa salviamo</h2><p>Nome utente, email, password in forma cifrata non reversibile, liste, episodi segnati, voti, recensioni, commenti e segnalazioni. Per bloccare gli accessi ripetuti conserviamo l'indirizzo IP dei tentativi e lo eliminiamo dopo 24 ore, al primo accesso successivo.</p>
    <h2 style={{ margin: '30px 0 12px' }}>Che cosa non facciamo</h2><p>Non usiamo cookie pubblicitari né strumenti di tracciamento. L'unico cookie serve a tenerti collegato, per 30 giorni.</p>
    <h2 style={{ margin: '30px 0 12px' }}>I tuoi diritti</h2><p>Dalle <Link className="link" href="/impostazioni">impostazioni</Link> puoi scaricare i tuoi dati, rendere privato il profilo o cancellare l'account in modo definitivo.</p></div>;
}
