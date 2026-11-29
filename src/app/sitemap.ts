import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
import { getAllSlugs } from '@/lib/cars';

export const revalidate = 86400;

const STATIC_PATHS = ['', '/voitures', '/a-propos', '/contact'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url.replace(/\/$/, '');

  // Helper: build an entry with fr + ar alternates.
  const entry = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  ): MetadataRoute.Sitemap[number] => ({
    url: `${base}${path || '/'}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
    alternates: {
      languages: {
        fr: `${base}${path || '/'}`,
        ar: `${base}/ar${path}`,
      },
    },
  });

  const staticEntries = STATIC_PATHS.map((p) =>
    entry(p, p === '' ? 1 : 0.7, p === '/voitures' ? 'daily' : 'monthly')
  );

  // Sold cars keep their detail page, so they stay in the sitemap too.
  const slugs = await getAllSlugs();
  const carEntries = slugs.map((slug) =>
    entry(`/voitures/${slug}`, 0.8, 'weekly')
  );

  return [...staticEntries, ...carEntries];
}
