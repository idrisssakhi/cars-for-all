/**
 * URLs for "car-images" storage object paths. Client-safe.
 *
 * On Cloudflare (OpenNext) the next/image optimizer can read a relative URL
 * only from static assets, never from a route handler like /img/[...path],
 * so a "/img/..." source fails with "upstream response is invalid". Images
 * shown through next/image therefore point straight at Supabase Storage
 * (allowed by images.remotePatterns in next.config.ts).
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');

function clean(path: string): string {
  return path.replace(/^\/+/, '');
}

/** Source for next/image and in-app previews. */
export function carImageUrl(path: string): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return SUPABASE_URL
    ? `${SUPABASE_URL}/storage/v1/object/public/car-images/${clean(path)}`
    : `/img/${clean(path)}`;
}

/**
 * Absolute URL for JSON-LD, Open Graph and anything read off-site. Uses the
 * site's own edge-cached /img proxy so crawlers and link previews don't
 * spend Supabase egress.
 */
export function absoluteCarImageUrl(path: string, siteUrl: string): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${siteUrl.replace(/\/$/, '')}/img/${clean(path)}`;
}
