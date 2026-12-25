import type { Metadata } from 'next';
import Link from 'next/link';
import { WelcomePicker } from '@/components/account';
import { Poster } from '@/components/art';
import { parseFilters, search } from '@/server/catalog';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'I tuoi primi tre', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireUser('/benvenuto');
  const f = parseFilters(await searchParams);
  const { items } = await search(f);
  return <div className="wrap page"><h1 style={{ marginBottom: 10 }}>Scegli tre anime che hai amato</h1>
    <p>Li mettiamo tra i preferiti, segnati come visti. <Link className="link" href="/">Salta per ora</Link></p>
    <WelcomePicker q={f.q ?? ''} choices={items.filter((a) => a.aired > 0).map((a) => ({ id: a.id, title: a.title, poster: <Poster show={a} /> }))} /></div>;
}
