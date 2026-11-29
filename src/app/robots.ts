import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  const base = SITE.url.replace(/\/$/, '');
  return {
    rules: [
      // Allow general crawlers + major AI crawlers (GPTBot, ClaudeBot,
      // PerplexityBot, Google-Extended …) everywhere except the back office.
      { userAgent: '*', allow: '/', disallow: ['/admin', '/admin/'] },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
