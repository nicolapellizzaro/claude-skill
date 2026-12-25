import '@fontsource-variable/m-plus-1';
import '@fontsource/shippori-mincho-b1/800.css';
import './globals.css';
import { Search } from 'lucide-react';
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Avatar } from '@/components/avatar';
import { Toaster } from '@/components/client';
import { Nav } from '@/components/nav';
import { isDemo } from '@/server/db';
import { currentUser } from '@/server/session';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: { default: 'Anime Platform, il tuo diario anime', template: '%s | Anime Platform' },
  description: 'Segna gli episodi, trova il prossimo anime e parlane senza spoiler.',
};
export const viewport: Viewport = { themeColor: '#0c0b16', viewportFit: 'cover' };

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  const profile = user ? `/u/${user.username}` : '/profilo';
  return (
    <html lang="it"><body>
      <a className="skip" href="#contenuto">Vai al contenuto</a>
      <header className="top"><div className="wrap">
        <Link className="logo" href="/">Anime Platform</Link>
        <Nav kind="top" profile={profile} />
        <form className="find" action="/esplora" role="search"><Search size={19} aria-hidden /><input type="search" name="q" aria-label="Cerca un anime" placeholder="Cerca un anime" /></form>
        {user ? <Link href={profile} aria-label={`Profilo di ${user.username}`}><Avatar n={user.avatar} /></Link> : <Link className="btn" href="/accedi">Accedi</Link>}
      </div></header>
      <main id="contenuto" tabIndex={-1} style={{ outline: 'none' }}>{children}</main>
      <footer className="foot"><div className="wrap">
        <p>{isDemo() ? 'Versione dimostrativa: opere, utenti e commenti sono inventati.' : 'Dati e immagini da TMDB. Questo prodotto usa l’API di TMDB ma non è approvato né certificato da TMDB.'}</p>
        <p className="row" style={{ gap: 20 }}><Link href="/crediti">Fonti dei dati</Link><Link href="/privacy">Privacy</Link>{user && user.role !== 'user' && <Link href="/admin">Amministrazione</Link>}</p>
      </div></footer>
      <Toaster /><Nav kind="tabs" profile={profile} />
    </body></html>
  );
}
