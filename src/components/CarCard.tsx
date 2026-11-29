import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { CarSummary } from '@/lib/car-filters';
import type { Locale } from '@/i18n/routing';
import { carImageUrl } from '@/lib/image';
import { formatPrice, formatNumber } from '@/lib/format';
import { Logo } from './Logo';
import { Plate } from './Plate';

export function CarCard({
  car,
  locale,
  priority = false,
}: {
  car: CarSummary;
  locale: Locale;
  /** Set on above-the-fold cards so the image loads eagerly (LCP). */
  priority?: boolean;
}) {
  const t = useTranslations();
  const tf = useTranslations('fuel');
  const ts = useTranslations('status');

  const title =
    (locale === 'ar' ? car.title_ar : car.title_fr) ||
    `${car.make} ${car.model}`;
  const cover = car.images?.[0] ? carImageUrl(car.images[0]) : null;
  const isSold = car.status === 'vendu';
  const showHT = car.vat_recoverable && car.price_ht != null;

  return (
    <Link
      href={`/voitures/${car.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,box-shadow] duration-200 hover:border-ink/20 hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-primary-50">
        {cover ? (
          <>
            {/* Loading skeleton — the photo paints over it once loaded. */}
            <div className="skeleton-shimmer absolute inset-0" aria-hidden />
            <Image
              src={cover}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
              quality={68}
              priority={priority}
              className={`object-cover ${isSold ? 'grayscale' : ''}`}
            />
          </>
        ) : (
          <div className="grid h-full place-items-center p-8 opacity-30">
            <Logo height={48} />
          </div>
        )}

        {isSold && (
          <div className="absolute inset-0 grid place-items-center bg-ink/45">
            <span className="rounded-md border border-white/70 px-3 py-1 text-sm font-medium text-white">
              {ts('vendu')}
            </span>
          </div>
        )}

        {car.status === 'reserve' && (
          <span className="absolute start-3 top-3 rounded-md bg-white/95 px-2 py-1 text-xs font-medium text-amber-700">
            {ts(car.status)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-medium leading-snug text-ink">{title}</h3>
        <p className="mt-0.5 text-sm text-muted">{t(`gearbox.${car.gearbox}`)}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <Plate label={t('car.year')}>{car.year}</Plate>
          <Plate label={t('car.mileage')}>
            {formatNumber(car.mileage_km, locale)} {t('car.km')}
          </Plate>
          <Plate label={t('car.fuel')}>{tf(car.fuel)}</Plate>
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <div>
            <p className="text-xl font-medium tabular-nums text-accent-ink">
              <bdi>{formatPrice(car.price_eur, locale)}</bdi>{' '}
              <span className="text-xs font-normal text-muted">{t('car.ttc')}</span>
            </p>
            {showHT && (
              <p className="mt-0.5 text-xs text-muted">
                <bdi>{formatPrice(car.price_ht!, locale)}</bdi> {t('car.ht')} ·{' '}
                {t('car.vatRecoverable')}
              </p>
            )}
          </div>
          <ArrowRight
            className="mb-1 h-[18px] w-[18px] shrink-0 text-muted transition-colors group-hover:text-accent rtl:rotate-180"
            strokeWidth={1.5}
            aria-hidden
          />
        </div>
      </div>
    </Link>
  );
}
