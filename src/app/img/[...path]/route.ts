/**
 * Same-origin proxy for the Supabase "car-images" bucket.
 *
 * On Cloudflare each original is stored in the edge cache (Cache API) after
 * the first download, so Supabase egress (capped on the Free plan) is paid
 * once per Cloudflare location rather than once per visitor or per
 * next/image variant. Under `next dev` / Node there is no Cache API and the
 * route simply streams from Supabase.
 *
 * Paths are random UUIDs never overwritten, so responses are immutable and
 * can be cached for a year by browsers and any CDN in front of the site.
 */

const CONTENT_TYPES: Record<string, string> = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  avif: 'image/avif',
  gif: 'image/gif',
};

const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const MAX_BYTES = 25_000_000;
const IMMUTABLE = 'public, max-age=31536000, immutable';

type EdgeCache = {
  match(req: Request): Promise<Response | undefined>;
  put(req: Request, res: Response): Promise<void>;
};

function edgeCache(): EdgeCache | null {
  const c = (globalThis as { caches?: { default?: EdgeCache } }).caches;
  return c?.default ?? null;
}

export async function GET(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await ctx.params;
  if (!segments?.length || !segments.every((s) => SEGMENT.test(s) && !s.includes('..'))) {
    return new Response('Not found', { status: 404 });
  }
  const ext = segments.at(-1)!.split('.').pop()!.toLowerCase();
  const type = CONTENT_TYPES[ext];
  if (!type) return new Response('Not found', { status: 404 });

  const cache = edgeCache();
  // Key on the path only, so query strings can't fragment or bust the cache.
  const cacheKey = new Request(new URL(`/img/${segments.join('/')}`, req.url).toString());
  const hit = await cache?.match(cacheKey);
  if (hit) return hit;

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const upstream = base
    ? await fetch(`${base}/storage/v1/object/public/car-images/${segments.join('/')}`, {
        cache: 'no-store', // cached at the edge below; keep it out of Next's data cache
      }).catch(() => null)
    : null;
  const body = upstream?.ok ? await upstream.arrayBuffer() : null;

  if (!body || body.byteLength === 0 || body.byteLength > MAX_BYTES) {
    // Short cache so a transient Supabase outage doesn't stick.
    return new Response('Not found', {
      status: 404,
      headers: { 'Cache-Control': 'public, max-age=60' },
    });
  }

  const res = new Response(body, {
    headers: {
      'Content-Type': type,
      'Content-Length': String(body.byteLength),
      'Cache-Control': IMMUTABLE,
      'X-Content-Type-Options': 'nosniff',
    },
  });
  if (cache) await cache.put(cacheKey, res.clone()).catch(() => {});
  return res;
}
