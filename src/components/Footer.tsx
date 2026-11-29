import { useTranslations } from 'next-intl';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SITE, whatsappLink } from '@/lib/site';
import { SocialLinks } from './SocialLinks';
import { Logo } from './Logo';

export function Footer() {
  const t = useTranslations();
  const year = 2026;

  const links = [
    { href: '/voitures', label: t('nav.cars') },
    { href: '/a-propos', label: t('nav.about') },
    { href: '/contact', label: t('nav.contact') },
  ];

  return (
    <footer className="bg-primary text-white">
      <div className="container-x grid gap-10 py-14 md:grid-cols-3">
        <div>
          <Logo height={64} onDark />
          <p className="mt-4 max-w-xs text-sm text-white/70">
            {t('footer.tagline')}
          </p>
          <SocialLinks className="mt-5" />
        </div>

        <div>
          <h3 className="text-sm text-white/50">
            {t('footer.explore')}
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-white/80 transition-colors hover:text-white"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm text-white/50">
            {t('footer.contact')}
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={SITE.phoneHref}
                className="flex items-center gap-2 text-white/80 transition-colors hover:text-white"
              >
                <Phone className="h-4 w-4 text-white/50" strokeWidth={1.5} aria-hidden />{' '}
                <bdi dir="ltr">{SITE.phone}</bdi>
              </a>
            </li>
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-white/80 transition-colors hover:text-white"
              >
                <MessageCircle className="h-4 w-4 text-white/50" strokeWidth={1.5} aria-hidden /> WhatsApp
              </a>
            </li>
            <li>
              <a
                href={`mailto:${SITE.email}`}
                className="flex items-center gap-2 text-white/80 transition-colors hover:text-white"
              >
                <Mail className="h-4 w-4 text-white/50" strokeWidth={1.5} aria-hidden /> <bdi>{SITE.email}</bdi>
              </a>
            </li>
            <li className="flex items-start gap-2 text-white/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/50" strokeWidth={1.5} aria-hidden />
              <bdi>
                {SITE.address.street}
                <br />
                {SITE.address.postalCode} {SITE.address.city},{' '}
                {SITE.address.country}
              </bdi>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x py-5 text-xs text-white/55">
          <p className="text-center sm:text-start">
            <bdi>
              {SITE.legal.name} · {SITE.legal.legalForm} · SIREN{' '}
              {SITE.legal.siren} · {SITE.address.street},{' '}
              {SITE.address.postalCode} {SITE.address.city},{' '}
              {SITE.address.country}
            </bdi>
          </p>
          <div className="mt-3 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-4 sm:flex-row">
            <p>
              © {year} {SITE.name}. {t('footer.rights')}
            </p>
            <p>
              {t('footer.developedBy')}{' '}
              <span className="text-white/75">
                {SITE.developer.name}
              </span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
