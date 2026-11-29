import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  Gauge,
  Calendar,
  CalendarClock,
  Fuel,
  Cog,
  Zap,
  DoorOpen,
  Users,
  Palette,
  MapPin,
  Ship,
  Phone,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';

import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { SITE, whatsappLink } from '@/lib/site';
import { getCarBySlug, getAllSlugs } from '@/lib/cars';
import { formatPrice, formatNumber, formatDate } from '@/lib/format';
import { absoluteCarImageUrl } from '@/lib/image';
import { CarGallery } from '@/components/CarGallery';
import { Plate } from '@/components/Plate';
import { JsonLd } from '@/components/JsonLd';
import { vehicleSchema, breadcrumbSchema } from '@/lib/structured-data';

// Admin edits refresh it on demand (admin/actions.ts); daily fallback.
export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const car = await getCarBySlug(slug);
  if (!car) return { title: SITE.name };

  const title =
    (locale === 'ar' ? car.title_ar : car.title_fr) ||
    `${car.make} ${car.model} ${car.year}`;
  const description =
    (locale === 'ar' ? car.description_ar : car.description_fr) ||
    `${title} — ${formatPrice(car.price_eur, locale as Locale)}`;
  const path = `/voitures/${slug}`;

  return {
    title: `${title} — ${SITE.name}`,
    description,
    alternates: {
      canonical: locale === 'fr' ? path : `/${locale}${path}`,
      languages: { fr: path, ar: `/ar${path}` },
    },
    openGraph: {
      title,
      description,
      url: `${SITE.url}${path}`,
      // Same-origin /img proxy — never expose the Supabase storage URL.
      images: car.images?.[0]
        ? [absoluteCarImageUrl(car.images[0], SITE.url)]
        : undefined,
    },
  };
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const car = await getCarBySlug(slug);
  if (!car) notFound();

  const t = await getTranslations('car');
  const tf = await getTranslations('fuel');
  const tg = await getTranslations('gearbox');
  const ts = await getTranslations('status');
  const loc = locale as Locale;

  const title =
    (loc === 'ar' ? car.title_ar : car.title_fr) ||
    `${car.make} ${car.model}`;
  const description = loc === 'ar' ? car.description_ar : car.description_fr;

  const specs = [
    { icon: Calendar, label: t('year'), value: String(car.year) },
    car.first_registration
      ? {
          icon: CalendarClock,
          label: t('firstRegistration'),
          value: formatDate(car.first_registration, loc),
        }
      : null,
    {
      icon: Gauge,
      label: t('mileage'),
      value: `${formatNumber(car.mileage_km, loc)} ${t('km')}`,
    },
    { icon: Fuel, label: t('fuel'), value: tf(car.fuel) },
    { icon: Cog, label: t('gearbox'), value: tg(car.gearbox) },
    car.power_hp
      ? { icon: Zap, label: t('power'), value: `${car.power_hp} ${t('ch')}` }
      : null,
    car.doors
      ? { icon: DoorOpen, label: t('doors'), value: String(car.doors) }
      : null,
    car.seats
      ? { icon: Users, label: t('seats'), value: String(car.seats) }
      : null,
    car.color ? { icon: Palette, label: t('color'), value: car.color } : null,
    car.location
      ? { icon: MapPin, label: t('location'), value: car.location }
      : null,
    { icon: Calendar, label: t('status'), value: ts(car.status) },
  ].filter(Boolean) as {
    icon: typeof Calendar;
    label: string;
    value: string;
  }[];

  const waMsg = t('whatsappMsg', {
    car: `${car.make} ${car.model}`,
    year: car.year,
  });

  return (
    <>
      <JsonLd data={vehicleSchema(car, loc)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: SITE.name, url: SITE.url },
          { name: t('back'), url: `${SITE.url}/voitures` },
          { name: title, url: `${SITE.url}/voitures/${car.slug}` },
        ])}
      />

      <div className="container-x py-8">
        <Link
          href="/voitures"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.5} aria-hidden />
          {t('back')}
        </Link>

        <div className="mt-6 grid gap-x-10 gap-y-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <CarGallery images={car.images} alt={title} />
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <p className="text-sm text-muted">{car.make}</p>
              <h1 className="mt-1 text-2xl font-medium leading-tight tracking-tight text-ink">
                {title}
              </h1>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Plate label={t('year')}>{car.year}</Plate>
                <Plate label={t('mileage')}>
                  {formatNumber(car.mileage_km, loc)} {t('km')}
                </Plate>
                <Plate label={t('fuel')}>{tf(car.fuel)}</Plate>
              </div>

              {car.status === 'vendu' && (
                <p className="mt-4 inline-flex items-center rounded-md bg-primary-50 px-2.5 py-1 text-sm font-medium text-ink">
                  {ts('vendu')}
                </p>
              )}

              {car.vat_recoverable && car.price_ht != null ? (
                <div className="mt-6 space-y-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-muted">{t('priceHT')}</span>
                    <span className="text-xl font-medium tabular-nums text-ink">
                      {formatPrice(car.price_ht, loc)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 border-t border-line pt-2">
                    <span className="text-sm text-muted">{t('priceTTC')}</span>
                    <span className="text-3xl font-medium tabular-nums text-accent-ink">
                      {formatPrice(car.price_eur, loc)}
                    </span>
                  </div>
                  <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800">
                    {t('vatRecoverable')}
                  </span>
                </div>
              ) : (
                <div className="mt-6">
                  <p className="text-3xl font-medium tabular-nums text-accent-ink">
                    {formatPrice(car.price_eur, loc)}
                  </p>
                  <span className="mt-1 inline-block text-xs font-medium text-muted">
                    {t('priceTTC')} · {t('vatNotRecoverable')}
                  </span>
                </div>
              )}

              {car.export_dz && (
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted">
                  <Ship className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  {t('exportEligible')}
                </p>
              )}

              <div className="mt-6 border-t border-line pt-6">
                <p className="font-medium text-ink">{t('interested')}</p>
                <p className="mt-1 text-sm text-muted">{t('interestedDesc')}</p>
                <div className="mt-4 flex flex-col gap-3">
                  <a
                    href={whatsappLink(waMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-5 font-medium text-white transition-colors hover:bg-accent-600"
                  >
                    <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                    {t('whatsapp')}
                  </a>
                  <a
                    href={SITE.phoneHref}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line px-5 font-medium text-ink transition-colors hover:border-ink/25"
                  >
                    <Phone className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                    {t('call')}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-lg font-medium text-ink">{t('specs')}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                {specs.map((s, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <s.icon
                      className="mt-0.5 h-[18px] w-[18px] shrink-0 text-muted"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <dt className="text-xs text-muted">{s.label}</dt>
                      <dd className="wrap-break-word text-sm font-medium text-ink">
                        {s.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          {description && (
            <div className="min-w-0 lg:col-start-1 lg:row-start-2">
              <h2 className="text-xl font-medium text-ink">
                {t('description')}
              </h2>
              <p className="mt-3 whitespace-pre-line wrap-break-word leading-relaxed text-muted">
                {description}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
