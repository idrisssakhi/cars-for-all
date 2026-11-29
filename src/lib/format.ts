import type { Locale } from '@/i18n/routing';

export function formatPrice(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-DZ' : 'fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-DZ' : 'fr-FR').format(
    value
  );
}

/** Format an ISO date (YYYY-MM-DD) as DD/MM/YYYY. */
export function formatDate(iso: string | null, locale: Locale): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('T')[0].split('-');
  if (!y || !m || !d) return iso;
  const formatted = `${d}/${m}/${y}`;
  // Arabic numerals stay Western for registration docs clarity.
  void locale;
  return formatted;
}

/** Build a URL-safe slug from make + model + year + a short id. */
export function buildSlug(
  make: string,
  model: string,
  year: number,
  id?: string
): string {
  const base = `${make}-${model}-${year}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = id ? `-${id.slice(0, 6)}` : '';
  return `${base}${suffix}`;
}
