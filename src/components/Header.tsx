'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Menu, X, Phone } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { SITE } from '@/lib/site';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

const links = [
  { href: '/', key: 'home' as const },
  { href: '/voitures', key: 'cars' as const },
  { href: '/a-propos', key: 'about' as const },
  { href: '/contact', key: 'contact' as const },
];

export function Header() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Track scroll so the bar can blend with the hero at the top and frost on scroll.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  // Pages whose first section is a dark band the header can blend into.
  // (The car detail page has a light top, so it keeps the solid header.)
  const darkHeroRoutes = ['/', '/voitures', '/a-propos', '/contact'];
  const hasDarkHero = darkHeroRoutes.includes(pathname);

  // Over a dark first band the header turns dark too, until scrolled.
  const overlay = hasDarkHero && !scrolled && !open;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        overlay
          ? 'border-white/10 bg-primary'
          : 'border-line bg-canvas/90 backdrop-blur-md'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center"
          aria-label={SITE.name}
          onClick={() => setOpen(false)}
        >
          <Logo height={38} variant="mark" onDark={overlay} priority />
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                overlay
                  ? isActive(l.href)
                    ? 'text-white'
                    : 'text-white/60 hover:text-white'
                  : isActive(l.href)
                    ? 'text-ink'
                    : 'text-muted hover:text-ink'
              }`}
            >
              {t(l.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher dark={overlay} />
          <a
            href={SITE.phoneHref}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-600"
          >
            <Phone className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            {t('cta')}
          </a>
        </div>

        <button
          type="button"
          className={`inline-flex cursor-pointer items-center justify-center rounded-lg p-2 transition-colors md:hidden ${
            overlay ? 'text-white' : 'text-primary'
          }`}
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-canvas md:hidden">
          <nav className="container-x flex flex-col py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(l.href) ? 'page' : undefined}
                className={`rounded-lg px-3 py-3 text-base transition-colors hover:bg-primary-50 ${
                  isActive(l.href) ? 'font-medium text-ink' : 'text-muted'
                }`}
              >
                {t(l.key)}
              </Link>
            ))}
            <div className="mt-3 flex items-center justify-between gap-3 px-1">
              <LanguageSwitcher />
              <a
                href={SITE.phoneHref}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white"
              >
                <Phone className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                <bdi dir="ltr">{SITE.phone}</bdi>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
