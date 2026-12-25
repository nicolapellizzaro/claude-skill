import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/account';
import { DEMO_PASSWORD } from '@/db/demo';
import { isDemo } from '@/server/db';
import { currentUser, safePath } from '@/server/session';

export const metadata: Metadata = { title: 'Accedi', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ da?: string }> }) {
  const back = safePath((await searchParams).da);
  if (await currentUser()) redirect(back);
  return <div className="wrap page" style={{ maxWidth: 480 }}><h1 style={{ marginBottom: 24 }}>Riprendi da dove eri</h1><AuthForm mode="accedi" back={back} />
    <p style={{ marginTop: 24 }}>Non hai un account? <Link className="link" href="/iscriviti">Iscriviti</Link></p>
    {isDemo() && <p className="shield sm">Per provare: giulia_demo@example.com, password {DEMO_PASSWORD}</p>}</div>;
}
