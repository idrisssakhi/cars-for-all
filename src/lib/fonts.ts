import { IBM_Plex_Mono, Readex_Pro } from 'next/font/google';

/**
 * Readex Pro is drawn for Arabic and Latin together, so FR and AR pages keep
 * one texture. Plex Mono sets figures: prices, mileage, coordinates.
 */
export const readex = Readex_Pro({
  subsets: ['latin', 'arabic'],
  weight: ['400', '500', '600'],
  variable: '--font-readex',
  display: 'swap',
});

export const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const fontVariables = `${readex.variable} ${plexMono.variable}`;
