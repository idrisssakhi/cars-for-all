import { getTranslations } from 'next-intl/server';
import { Star, ExternalLink } from 'lucide-react';

import type { GoogleReviewsData } from '@/lib/reviews';
import { FadeIn } from '@/components/FadeIn';

function Stars({ value, className = '' }: { value: number; className?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={`inline-flex ${className}`} aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rounded ? 'fill-amber-400 text-amber-400' : 'text-line'
          }`}
        />
      ))}
    </span>
  );
}

export async function Reviews({ data }: { data: GoogleReviewsData | null }) {
  if (!data || data.reviews.length === 0) return null;
  const t = await getTranslations('reviews');

  return (
    <section className="py-20 lg:py-24">
      <div className="container-x">
        <FadeIn className="flex flex-col items-center gap-3 text-center">
          <h2 className="text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            {t('title')}
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-medium tabular-nums text-ink">
              {data.rating.toFixed(1)}
            </span>
            <Stars value={data.rating} />
            <span className="text-sm text-muted">
              {t('basedOn', { count: data.total })}
            </span>
          </div>
          {data.googleMapsUri && (
            <a
              href={data.googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-ink hover:underline"
            >
              {t('seeOnGoogle')}
              <ExternalLink className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </a>
          )}
        </FadeIn>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.reviews.map((r, i) => (
            <FadeIn key={`${r.author}-${i}`} delay={i * 0.05}>
              <figure className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-50 text-sm font-medium text-ink">
                    {r.author.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <figcaption className="font-medium text-ink">
                      {r.author}
                    </figcaption>
                    {r.relativeTime && (
                      <p className="text-xs text-muted">{r.relativeTime}</p>
                    )}
                  </div>
                </div>
                <Stars value={r.rating} className="mt-4" />
                <blockquote className="mt-3 line-clamp-5 text-sm leading-relaxed text-muted">
                  {r.text}
                </blockquote>
              </figure>
            </FadeIn>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted">{t('source')}</p>
      </div>
    </section>
  );
}
