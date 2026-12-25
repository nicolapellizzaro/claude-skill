import type { MetadataRoute } from 'next';
import { isDemo } from '@/server/db';

export const dynamic = 'force-dynamic';
export default function robots(): MetadataRoute.Robots {
  return isDemo() ? { rules: { userAgent: '*', disallow: '/' } } : { rules: { userAgent: '*', disallow: ['/api/', '/admin'] }, sitemap: `${process.env.SITE_URL}/sitemap.xml` };
}
