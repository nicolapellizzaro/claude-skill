import type { Metadata } from 'next';
import { isDemo } from '@/server/db';

export const metadata: Metadata = { title: 'Fonti dei dati' };
export default function Page() {
  return <div className="wrap page narrow"><h1 style={{ marginBottom: 20 }}>Fonti dei dati</h1>
    {isDemo() ? <p>Questa è una versione dimostrativa. Opere, autori, studi, utenti, voti e commenti sono inventati, e le illustrazioni sono originali. Qualsiasi somiglianza con opere reali è casuale.</p> : <><p>Schede e immagini arrivano da <a className="link" href="https://www.themoviedb.org">TMDB</a>. Questo prodotto usa l'API di TMDB ma non è approvato né certificato da TMDB.</p><p>Le informazioni su dove guardare arrivano da <a className="link" href="https://www.justwatch.com/it">JustWatch</a>.</p><p>Le immagini appartengono ai rispettivi titolari.</p></>}
    <h2 style={{ margin: '30px 0 12px' }}>Che cosa è nostro</h2><p>Voti, recensioni, commenti e consigli nascono solo dalle persone iscritte qui. Non importiamo voti da altri siti.</p>
    <h2 style={{ margin: '30px 0 12px' }}>Come nascono i consigli</h2><p>Confrontiamo i generi che voti bene, le opere simili a quelle che hai amato, la durata delle serie che finisci e le tendenze del momento. Accanto a ogni consiglio trovi il motivo che ha pesato di più.</p></div>;
}
