import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Check } from 'lucide-react';

import { Link } from '@/i18n/navigation';
import { SITE } from '@/lib/site';
import { FadeIn } from '@/components/FadeIn';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  return {
    title: `${t('title')} — ${SITE.name}`,
    description: t('lead'),
    alternates: {
      canonical: locale === 'fr' ? '/a-propos' : `/${locale}/a-propos`,
      languages: { fr: '/a-propos', ar: '/ar/a-propos' },
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('about');
  const tl = await getTranslations('legal');

  const values = [t('v1'), t('v2'), t('v3')];

  const legalRows = [
    { label: tl('company'), value: SITE.legal.name },
    { label: tl('legalForm'), value: SITE.legal.legalForm },
    { label: tl('siren'), value: SITE.legal.siren },
    { label: tl('siret'), value: SITE.legal.siret },
    { label: tl('vat'), value: SITE.legal.vat },
    {
      label: tl('ape'),
      value: `${SITE.legal.ape} — ${SITE.legal.apeLabel}`,
    },
    {
      label: tl('address'),
      value: `${SITE.address.street}, ${SITE.address.postalCode} ${SITE.address.city}, ${SITE.address.country}`,
    },
  ];

  return (
    <>
      <section className="-mt-16 bg-primary pb-16 pt-28 text-white">
        <div className="container-x">
          <h1 className="max-w-3xl text-3xl font-medium tracking-tight sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/75">{t('lead')}</p>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <FadeIn className="space-y-5 text-lg leading-relaxed text-muted">
            <p>{t('p1')}</p>
            <p>{t('p2')}</p>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="rounded-2xl border border-line bg-surface p-7">
              <h2 className="text-xl font-medium text-ink">{t('values')}</h2>
              <ul className="mt-5 space-y-4">
                {values.map((v) => (
                  <li key={v} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center text-accent-ink">
                      <Check className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                    </span>
                    <span className="text-muted">{v}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/contact"
                className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-600"
              >
                {t('ctaButton')}
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-16">
        <div className="container-x">
          <FadeIn>
            <h2 className="text-2xl font-medium text-ink">{tl('title')}</h2>
            <dl className="mt-6 grid gap-x-8 gap-y-4 rounded-2xl border border-line bg-canvas p-7 sm:grid-cols-2">
              {legalRows.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col border-b border-line pb-3 last:border-0 sm:[&:nth-last-child(-n+2)]:border-0"
                >
                  <dt className="text-sm text-muted">{row.label}</dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    <bdi>{row.value}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
