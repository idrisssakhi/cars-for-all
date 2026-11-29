/**
 * Central company / site configuration.
 * Edit phone, address, and social links here — they propagate everywhere
 * (header, footer, contact page, WhatsApp buttons, SEO structured data).
 */
export const SITE = {
  name: 'Cars For All by Picee',
  shortName: 'CFA',
  legalName: 'CARSFORALLBYPICEE',
  // Short pitch reused in metadata and the hero.
  taglineFr: 'Vente de véhicules à Paris & exportation vers le Maghreb',
  taglineAr: 'بيع السيارات في باريس والتصدير إلى المغرب العربي',

  // TODO(CFA): set the real domain (also NEXT_PUBLIC_SITE_URL).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://carsforallbypicee.com',

  phone: '+33 6 98 92 71 00',
  phoneHref: 'tel:+33698927100',
  whatsapp: '33698927100', // digits only, international format, no "+"
  // TODO(CFA): confirm the real e-mail address before launch.
  email: 'contact@carsforallbypicee.com',

  address: {
    street: '9 avenue du Général de Gaulle',
    city: 'Montmagny',
    postalCode: '95360',
    country: 'France',
  },

  // Official registration data (annuaire-entreprises.data.gouv.fr).
  legal: {
    name: 'CARSFORALLBYPICEE',
    legalForm: 'SAS',
    siren: '945 252 849',
    siret: '945 252 849 00019',
    vat: 'FR31 945 252 849',
    ape: '45.11Z',
    apeLabel: 'Commerce de voitures et de véhicules automobiles légers',
    foundingDate: '2025-06-08',
  },

  // Public profiles. Leave a value empty to hide that icon everywhere.
  // TODO(CFA): add the Google Business, Instagram, TikTok links.
  social: {
    google: '',
    instagram: '',
    tiktok: '',
    facebook: '',
  },

  // Working area for the AutoDealer schema.
  serviceAreas: ['France', 'Algérie / Algeria', 'Maroc / Morocco', 'Tunisie / Tunisia'],

  /** SEO keywords — surfaced in <meta name="keywords"> and the llms.txt summary. */
  keywords: [
    // Brand
    'Cars For All by Picee',
    'Cars For All',
    'CFA by Picee',
    'carsforallbypicee',
    // Core activity
    'achat voiture Paris',
    'voiture occasion Paris',
    'garage automobile Montmagny',
    'vente voiture Montmagny',
    'voiture occasion Val-d’Oise',
    'voiture d’occasion récente',
    'vente de véhicules',
    'voiture pas chère Paris',
    'mandataire automobile Paris',
    // Recent / under-3-years (Algerian customs threshold)
    'véhicule moins de 3 ans',
    'voiture de moins de 3 ans',
    'voiture moins de 3 ans export',
    'véhicule récent',
    'voiture première main',
    // Export
    'voiture pour exportation',
    'export voiture Algérie',
    'exportation véhicule Algérie',
    'véhicule export Maghreb',
    'export voiture Maroc',
    'export voiture Tunisie',
    'TVA récupérable export',
    'voiture hors taxe export',
    // Where buyers search
    'leboncoin voiture',
    'la centrale occasion',
    'autoscout24',
    // Popular makes
    'Volkswagen occasion',
    'Peugeot occasion',
    'Renault occasion',
    'Mercedes occasion',
    'BMW occasion',
    'Audi occasion',
  ] as string[],

  developer: {
    name: 'SKH Tech Labs',
  },
} as const;

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${SITE.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
