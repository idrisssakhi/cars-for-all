'use client';

import { useTranslations } from 'next-intl';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FUEL_TYPES, GEARBOX_TYPES } from '@/lib/types';

type Params = Record<string, string | undefined>;

export function CarFilters({
  makes,
  current,
  onChange,
}: {
  makes: string[];
  current: Params;
  onChange: (next: Params) => void;
}) {
  const t = useTranslations('cars');
  const tf = useTranslations('fuel');
  const tg = useTranslations('gearbox');

  function update(key: string, value: string) {
    onChange({ ...current, [key]: value || undefined });
  }

  function reset() {
    onChange({});
  }

  const hasFilters = Object.values(current).some(Boolean);
  const field =
    'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-primary';

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          {t('filters')}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
            {t('reset')}
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="relative block">
          <span className="sr-only">{t('search')}</span>
          <Search
            className="pointer-events-none absolute top-1/2 ms-3 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={current.q ?? ''}
            placeholder={t('search')}
            onChange={(e) => update('q', e.target.value)}
            className={`${field} ps-9`}
          />
        </label>

        <label className="block">
          <span className="sr-only">{t('make')}</span>
          <select
            value={current.make ?? ''}
            onChange={(e) => update('make', e.target.value)}
            className={`${field} cursor-pointer`}
          >
            <option value="">{t('allMakes')}</option>
            {makes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="sr-only">{t('fuel')}</span>
          <select
            value={current.fuel ?? ''}
            onChange={(e) => update('fuel', e.target.value)}
            className={`${field} cursor-pointer`}
          >
            <option value="">{t('fuel')} — {t('allFuels')}</option>
            {FUEL_TYPES.map((f) => (
              <option key={f} value={f}>
                {tf(f)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="sr-only">{t('gearbox')}</span>
          <select
            value={current.gearbox ?? ''}
            onChange={(e) => update('gearbox', e.target.value)}
            className={`${field} cursor-pointer`}
          >
            <option value="">{t('gearbox')} — {t('allGearboxes')}</option>
            {GEARBOX_TYPES.map((g) => (
              <option key={g} value={g}>
                {tg(g)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="sr-only">{t('maxPrice')}</span>
          <input
            type="number"
            min={0}
            step={1000}
            value={current.maxPrice ?? ''}
            placeholder={t('maxPrice')}
            onChange={(e) => update('maxPrice', e.target.value)}
            className={field}
          />
        </label>

        <label className="block">
          <span className="sr-only">{t('minYear')}</span>
          <input
            type="number"
            min={1990}
            max={2030}
            value={current.minYear ?? ''}
            placeholder={t('minYear')}
            onChange={(e) => update('minYear', e.target.value)}
            className={field}
          />
        </label>
      </div>

      <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm text-primary">
        <input
          type="checkbox"
          checked={current.exportDz === '1'}
          onChange={(e) => update('exportDz', e.target.checked ? '1' : '')}
          className="h-4 w-4 cursor-pointer rounded border-line accent-accent"
        />
        {t('exportDz')}
      </label>
    </div>
  );
}
