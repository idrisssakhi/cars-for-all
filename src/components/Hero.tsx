import { useTranslations } from 'next-intl';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SITE, whatsappLink } from '@/lib/site';
import { RouteChart } from './RouteChart';

/**
 * Server component — the hero is the LCP element, so its entrance is done with
 * pure CSS animations (see globals.css). That paints the text immediately on
 * first render instead of gating it behind framer-motion hydration.
 * prefers-reduced-motion is handled in CSS.
 */
export function Hero() {
  const t = useTranslations('home');

  const stats = [
    { value: t('stat1Value'), label: t('stat1Label') },
    { value: t('stat2Value'), label: t('stat2Label') },
    { value: t('stat3Value'), label: t('stat3Label') },
    { value: t('stat4Value'), label: t('stat4Label') },
  ];

  return (
    // -mt-16 + pt-16 pulls the hero up under the transparent header.
    <section className="relative -mt-16 flex min-h-[100svh] flex-col bg-primary pt-16 text-white">
      <div className="container-x grid flex-1 content-center gap-12 py-12 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-center lg:gap-16">
        <div className="animate-fade-up">
          <p className="text-sm text-white/60">{t('heroEyebrow')}</p>

          <h1 className="mt-5 max-w-[18ch] text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            {t('heroTitle')}{' '}
            <span className="text-white/55">{t('heroHighlight')}</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
            {t('heroSubtitle')}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/voitures"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-300"
            >
              {t('heroPrimary')}
              <ArrowRight className="h-[18px] w-[18px] rtl:rotate-180" strokeWidth={1.5} aria-hidden />
            </Link>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/15 px-6 font-medium text-white transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
              {t('heroSecondary')}
            </a>
          </div>
        </div>

        <div className="animate-fade" style={{ animationDelay: '0.15s' }}>
          <RouteChart />
        </div>
      </div>

      <dl className="border-t border-white/10">
        <div className="container-x grid grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`py-6 lg:py-8 ${i % 2 === 1 ? 'ps-6' : 'pe-6'} ${
                i > 0 ? 'lg:border-s lg:border-white/10 lg:ps-6' : ''
              } ${i >= 2 ? 'border-t border-white/10 lg:border-t-0' : ''}`}
            >
              <dt className="text-base font-medium text-white">
                <bdi>{s.value}</bdi>
              </dt>
              <dd className="mt-1 text-sm leading-snug text-white/55">{s.label}</dd>
            </div>
          ))}
        </div>
      </dl>

      <p className="sr-only">
        {SITE.name} — {SITE.taglineFr} / {SITE.taglineAr}
      </p>
    </section>
  );
}
