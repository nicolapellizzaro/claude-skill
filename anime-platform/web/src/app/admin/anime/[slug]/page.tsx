import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AnimeForm } from '@/components/admin';
import { bySlug } from '@/server/catalog';
import { requireUser } from '@/server/session';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser(`/admin/anime/${slug}`);
  const a = await bySlug(slug);
  if (user.role !== 'admin' || !a) notFound();
  return <div className="narrow"><p><Link className="link" href="/admin?vista=schede">Tutte le schede</Link></p><h1 style={{ marginBottom: 22 }}>Correggi {a.title}</h1><AnimeForm show={a} /></div>;
}
