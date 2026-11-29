import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Phone, MessageCircle, Mail, MapPin, Star } from 'lucide-react';

import { SITE, whatsappLink } from '@/lib/site';
import { FadeIn } from '@/components/FadeIn';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact' });
  return {
    title: `${t('title')} — ${SITE.name}`,
    description: t('subtitle'),
    alternates: {
      canonical: locale === 'fr' ? '/contact' : `/${locale}/contact`,
      languages: { fr: '/contact', ar: '/ar/contact' },
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');

  const items = [
    {
      icon: Phone,
      label: t('phone'),
      value: SITE.phone,
      href: SITE.phoneHref,
    },
    {
      icon: MessageCircle,
      label: t('whatsapp'),
      value: SITE.phone,
      href: whatsappLink(),
    },
    {
      icon: Mail,
      label: t('email'),
      value: SITE.email,
      href: `mailto:${SITE.email}`,
    },
    {
      icon: MapPin,
      label: t('address'),
      value: `${SITE.address.street}, ${SITE.address.postalCode} ${SITE.address.city}, ${SITE.address.country}`,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${SITE.address.street}, ${SITE.address.postalCode} ${SITE.address.city}`
      )}`,
    },
    ...(SITE.social.google
      ? [
          {
            icon: Star,
            label: t('google'),
            value: t('googleValue'),
            href: SITE.social.google,
          },
        ]
      : []),
  ];

  return (
    <>
      <section className="-mt-16 bg-primary pb-16 pt-28 text-white">
        <div className="container-x">
          <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/75">{t('subtitle')}</p>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-6 sm:grid-cols-2">
          {items.map((it, i) => {
            const Inner = (
              <div className={`flex h-full items-start gap-4 rounded-2xl border border-line bg-surface p-6 ${it.href ? 'transition-colors hover:border-ink/25' : ''}`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line text-muted">
                  <it.icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                </span>
                <div>
                  <p className="text-sm text-muted">{it.label}</p>
                  <p className="mt-0.5 font-medium text-ink">
                    <bdi>{it.value}</bdi>
                  </p>
                </div>
              </div>
            );
            return (
              <FadeIn key={it.label} delay={i * 0.06}>
                {it.href ? (
                  <a
                    href={it.href}
                    target={it.href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="block"
                  >
                    {Inner}
                  </a>
                ) : (
                  Inner
                )}
              </FadeIn>
            );
          })}
        </div>

        <FadeIn delay={0.2}>
          <div className="mt-10 rounded-2xl border border-line bg-surface p-8 text-center">
            <p className="text-muted">{t('hours')}</p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-600"
              >
                <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                {t('whatsappCta')}
              </a>
              <a
                href={SITE.phoneHref}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-6 font-medium text-ink transition-colors hover:border-ink/25"
              >
                <Phone className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                {t('callCta')}
              </a>
            </div>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
