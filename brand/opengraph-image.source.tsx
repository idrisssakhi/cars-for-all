import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE } from '@/lib/site';
import { routing } from '@/i18n/routing';

export const alt = SITE.name;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Rendered once at build time: the logo is read from disk, which isn't
// available at runtime on Cloudflare Workers.
export const dynamic = 'force-static';
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Social card shared across the public site.
export default async function OgImage() {
  const logo = await readFile(
    join(process.cwd(), 'src/assets/logo_cfa_secondaire.png')
  );
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 64,
          padding: '72px',
          background:
            '#0a0b0d',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={420} height={214} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ fontSize: 58, fontWeight: 500, lineHeight: 1.1 }}>
            Votre voiture,
          </div>
          <div
            style={{
              fontSize: 58,
              fontWeight: 500,
              lineHeight: 1.1,
              color: '#5ea8ff',
            }}
          >
            de Paris au Maghreb
          </div>
          <div style={{ marginTop: 28, fontSize: 26, color: 'rgba(255,255,255,0.7)', lineHeight: 1.35 }}>
            {SITE.taglineFr}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
