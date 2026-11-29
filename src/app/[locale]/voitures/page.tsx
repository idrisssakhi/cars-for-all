import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import type { Locale } from '@/i18n/routing';
import { SITE } from '@/lib/site';
import { countSoldCars, getCars, getMakes } from '@/lib/cars';
import { toSummary } from '@/lib/car-filters';
import { CarList } from '@/components/CarList';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/structured-data';

// Static + on-demand revalidation from the admin actions. Filtering happens
// client-side (CarList), so this page never reads searchParams and every
// visit is served from the ISR cache instead of a fresh render + DB query.
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'cars' });
  return {
    title: `${t('title')} — ${SITE.name}`,
    description: t('subtitle'),
    alternates: {
      canonical: locale === 'fr' ? '/voitures' : `/${locale}/voitures`,
      languages: { fr: '/voitures', ar: '/ar/voitures' },
    },
  };
}

export default async function CarsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('cars');

  // Sold cars are left out of the page (fewer photos, smaller payload) and
  // paged in from /api/cars/sold only if the visitor asks for them.
  const [cars, makes, soldTotal] = await Promise.all([
    getCars(),
    getMakes(),
    countSoldCars(),
  ]);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: SITE.name, url: SITE.url },
          { name: t('title'), url: `${SITE.url}/voitures` },
        ])}
      />

      <section className="-mt-16 bg-primary pb-14 pt-28 text-white">
        <div className="container-x">
          <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-2 max-w-2xl text-white/75">{t('subtitle')}</p>
        </div>
      </section>

      <div className="container-x py-10">
        <CarList
          cars={cars.map(toSummary)}
          makes={makes}
          soldTotal={soldTotal}
          locale={locale as Locale}
        />
      </div>
    </>
  );
}
