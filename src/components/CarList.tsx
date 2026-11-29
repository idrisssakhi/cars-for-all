'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';

import type { Locale } from '@/i18n/routing';
import { filterCars, type CarSummary } from '@/lib/car-filters';
import { CarCard } from '@/components/CarCard';
import { CarFilters } from '@/components/CarFilters';
import { SoldCars } from '@/components/SoldCars';

type Params = Record<string, string | undefined>;

const KEYS = ['q', 'make', 'fuel', 'gearbox', 'maxPrice', 'minYear', 'exportDz'];

/**
 * Filters the inventory in the browser. The page itself stays static (ISR),
 * so changing a filter or typing in the search box no longer triggers a
 * server render + database query — the full list is already in the HTML.
 * Filters are mirrored to the URL so filtered links stay shareable.
 */
export function CarList({
  cars,
  makes,
  soldTotal = 0,
  locale,
}: {
  /** Cars still for sale; sold ones are paged in by <SoldCars>. */
  cars: CarSummary[];
  makes: string[];
  soldTotal?: number;
  locale: Locale;
}) {
  const t = useTranslations('cars');
  const [params, setParams] = useState<Params>({});

  // Read filters from the URL after hydration (keeps the SSR list unfiltered
  // and crawlable, without opting the page into dynamic rendering).
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const initial: Params = {};
    for (const k of KEYS) initial[k] = sp.get(k) ?? undefined;
    setParams(initial);
  }, []);

  function update(next: Params) {
    setParams(next);
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) sp.set(k, v);
    const qs = sp.toString();
    window.history.replaceState(
      null,
      '',
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname
    );
  }

  const filtered = useMemo(
    () =>
      filterCars(cars, {
        make: params.make,
        fuel: params.fuel,
        gearbox: params.gearbox,
        maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
        minYear: params.minYear ? Number(params.minYear) : undefined,
        exportDz: params.exportDz === '1',
        q: params.q,
      }),
    [cars, params]
  );
  const count = filtered.length;
  // Same filters for the sold section; changing them remounts it.
  const soldQuery = useMemo(() => {
    const sp = new URLSearchParams();
    for (const k of KEYS) if (params[k]) sp.set(k, params[k]!);
    return sp.toString();
  }, [params]);

  return (
    <>
      <CarFilters makes={makes} current={params} onChange={update} />

      <p className="mt-6 text-sm font-medium text-muted">
        {t(count === 1 ? 'resultsOne' : 'resultsOther', { count })}
      </p>

      {count > 0 ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((car, i) => (
            <CarCard key={car.id} car={car} locale={locale} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="text-muted">{t('empty')}</p>
        </div>
      )}

      {soldTotal > 0 && (
        <SoldCars key={soldQuery} query={soldQuery} locale={locale} />
      )}
    </>
  );
}
