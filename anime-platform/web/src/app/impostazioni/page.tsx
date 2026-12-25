import type { Metadata } from 'next';
import { DeleteAccount, SettingsForm } from '@/components/account';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'Impostazioni', robots: { index: false } };
export default async function Page() {
  const { username, bio, avatar, isPublic, email } = await requireUser('/impostazioni');
  return <div className="wrap page narrow"><h1 style={{ marginBottom: 8 }}>Impostazioni</h1><p className="mut">{username}, {email}</p>
    <div style={{ margin: '26px 0 44px' }}><SettingsForm user={{ username, bio, avatar, isPublic }} /></div>
    <h2 style={{ marginBottom: 12 }}>I tuoi dati</h2><p>Scarica tutto ciò che abbiamo salvato su di te, in formato JSON.</p><p><a className="btn" href="/api/me/export">Scarica i miei dati</a></p>
    <details className="box" style={{ marginTop: 30 }}><summary>Cancella l'account</summary><DeleteAccount /></details></div>;
}
