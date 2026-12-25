import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'Amministrazione', robots: { index: false } };
export default async function Layout({ children }: { children: ReactNode }) {
  if ((await requireUser('/admin')).role === 'user') notFound();
  return <div className="wrap page">{children}</div>;
}
