import type { MetadataRoute } from 'next';
import { allSlugs } from '@/server/catalog';

export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL || 'http://localhost:3000';
  return [{ url: base }, { url: `${base}/esplora` }, { url: `${base}/community` }, ...(await allSlugs()).map((a) => ({ url: `${base}/anime/${a.slug}`, lastModified: a.updatedAt }))];
}
