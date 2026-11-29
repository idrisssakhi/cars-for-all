import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // Every quality × width pair is a separate optimized file; keep the grid
    // small. 75 is the default, 68 is what CarCard thumbnails use.
    qualities: [68, 75],
    // Car photos live at immutable UUID paths, so optimized variants can be
    // cached for 31 days.
    minimumCacheTTL: 2678400,
    // Fewer breakpoints = fewer variants to generate/cache per photo.
    deviceSizes: [640, 1080, 1920],
    imageSizes: [96, 256, 384],
    maximumResponseBody: 25_000_000,
    // next/image reads car photos straight from Supabase Storage: on
    // Cloudflare the optimizer can't use the /img route handler as a source
    // (see src/lib/image.ts). /img stays for off-site links (OG, JSON-LD).
    // Set NEXT_PUBLIC_SUPABASE_HOSTNAME to "<project-ref>.supabase.co".
    remotePatterns: [
      {
        protocol: 'https',
        hostname: process.env.NEXT_PUBLIC_SUPABASE_HOSTNAME ?? '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
