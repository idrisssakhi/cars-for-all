import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { SITE, whatsappLink } from "@/lib/site";
import { getFeaturedCars } from "@/lib/cars";
import { getGoogleReviews } from "@/lib/reviews";
import { Hero } from "@/components/Hero";
import { CarCard } from "@/components/CarCard";
import { Reviews } from "@/components/Reviews";
import { FadeIn } from "@/components/FadeIn";
import { JsonLd } from "@/components/JsonLd";
import { autoDealerSchema } from "@/lib/structured-data";

// ISR — admin edits refresh it on demand; daily fallback (matches reviews cache).
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  const title = `${SITE.name} — ${locale === "ar" ? SITE.taglineAr : SITE.taglineFr}`;
  return {
    title,
    description: t("heroSubtitle"),
    alternates: {
      canonical: locale === "fr" ? "/" : `/${locale}`,
      languages: { fr: "/", ar: "/ar" },
    },
    openGraph: { title, description: t("heroSubtitle"), url: SITE.url },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const [cars, reviews] = await Promise.all([
    getFeaturedCars(6),
    getGoogleReviews(),
  ]);

  const why = [
    { title: t("why1Title"), desc: t("why1Desc") },
    { title: t("why2Title"), desc: t("why2Desc") },
    { title: t("why3Title"), desc: t("why3Desc") },
    { title: t("why4Title"), desc: t("why4Desc") },
  ];

  return (
    <>
      <JsonLd data={autoDealerSchema()} />
      <Hero />

      {/* Featured cars */}
      <section
        id="vehicules"
        className="container-x scroll-mt-20 py-20 lg:py-24"
      >
        <FadeIn className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              {t("featuredTitle")}
            </h2>
            <p className="mt-2 max-w-xl text-muted">{t("featuredSubtitle")}</p>
          </div>
          <Link
            href="/voitures"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-ink/25"
          >
            {t("viewAll")}
            <ArrowRight
              className="h-4 w-4 rtl:rotate-180"
              strokeWidth={1.5}
              aria-hidden
            />
          </Link>
        </FadeIn>

        {cars.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((car, i) => (
              <FadeIn key={car.id} delay={i * 0.05}>
                <CarCard car={car} locale={locale as Locale} />
              </FadeIn>
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-2xl border border-dashed border-line bg-surface p-10 text-center text-muted">
            {t("featuredSubtitle")}
          </p>
        )}
      </section>

      {/* Why CFA */}
      <section className="border-y border-line bg-surface py-20 lg:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-20">
          <FadeIn>
            <h2 className="text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              {t("whyTitle")}
            </h2>
            <p className="mt-3 text-muted">{t("whySubtitle")}</p>
          </FadeIn>

          <FadeIn delay={0.05}>
            <ol className="grid gap-x-12 sm:grid-cols-2">
              {why.map((w, i) => (
                <li
                  key={w.title}
                  className="flex gap-4 border-t border-line py-6"
                >
                  <span
                    className="font-mono text-sm tabular-nums text-accent-ink"
                    aria-hidden
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-medium text-ink">{w.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {w.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </FadeIn>
        </div>
      </section>

      {/* Google reviews (rendered only when configured + available) */}
      <Reviews data={reviews} />

      {/* CTA */}
      <section className="container-x py-20 lg:py-24">
        <FadeIn>
          <div className="grid items-center gap-8 rounded-2xl border border-line bg-surface p-8 sm:p-12 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                {t("ctaTitle")}
              </h2>
              <p className="mt-3 max-w-xl text-muted">{t("ctaSubtitle")}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-600"
              >
                <MessageCircle
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.5}
                  aria-hidden
                />
                {t("ctaButton")}
              </a>
              <a
                href={SITE.phoneHref}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line px-6 font-medium text-ink transition-colors hover:border-ink/25"
              >
                <Phone
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <bdi dir="ltr">{SITE.phone}</bdi>
              </a>
            </div>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
