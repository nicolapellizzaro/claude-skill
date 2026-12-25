import { redirect } from 'next/navigation';

/** Destinazione del modulo "Vai all'episodio". */
export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ n?: string }> }) {
  const n = Number((await searchParams).n);
  const slug = encodeURIComponent((await params).slug);
  redirect(Number.isInteger(n) && n > 0 ? `/anime/${slug}/episodio/${n}` : `/anime/${slug}`);
}
