'use client';

import { useLocale } from 'next-intl';
import { Languages } from 'lucide-react';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

/** Toggles between FR and AR while keeping the current path. */
export function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const next: Locale = locale === 'fr' ? 'ar' : 'fr';

  return (
    <button
      type="button"
      onClick={() => router.replace(pathname, { locale: next })}
      className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm transition-colors ${
        dark
          ? 'text-white/70 hover:bg-white/[0.06] hover:text-white'
          : 'text-muted hover:bg-primary-50 hover:text-ink'
      }`}
      aria-label={next === 'ar' ? 'التبديل إلى العربية' : 'Passer au français'}
    >
      <Languages className="h-4 w-4" strokeWidth={1.5} aria-hidden />
      {next === 'ar' ? 'العربية' : 'Français'}
    </button>
  );
}
