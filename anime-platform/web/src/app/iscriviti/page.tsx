import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/account';
import { currentUser } from '@/server/session';

export const metadata: Metadata = { title: 'Iscriviti' };
export default async function Page() {
  if (await currentUser()) redirect('/');
  return <div className="wrap page" style={{ maxWidth: 480 }}><h1 style={{ marginBottom: 10 }}>Crea il tuo diario</h1><p style={{ marginBottom: 24 }}>Poi scegli tre anime che hai amato: bastano per i primi consigli.</p><AuthForm mode="iscriviti" back="/" />
    <p style={{ marginTop: 24 }}>Hai già un account? <Link className="link" href="/accedi">Accedi</Link></p><p className="sm mut">Che cosa salviamo e perché: <Link className="link" href="/privacy">Privacy</Link></p></div>;
}
