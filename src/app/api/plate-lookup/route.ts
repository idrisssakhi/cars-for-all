import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type {
  FuelType,
  GearboxType,
  PlateLookupResult,
} from '@/lib/types';

// Looks up a French vehicle from its immatriculation (SIV) and returns the
// fields the admin car form can auto-fill. The SIV dataset is not public, so
// this calls a third-party provider. Default provider: apiplaqueimmatriculation.com
// (override PLATE_API_URL to swap providers — adapt mapProviderData if you do).
// Admin-only, low volume.

const PLATE_API_URL =
  process.env.PLATE_API_URL ?? 'https://api.apiplaqueimmatriculation.com/plaque';

/** Normalise "AA-123-AA", "aa123aa"… to uppercase alphanumerics. */
function normalizePlate(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

const FR_PLATE = /^[A-Z]{2}\d{3}[A-Z]{2}$/; // SIV format since 2009 (AA-123-AA)

function mapFuel(raw: unknown): FuelType | undefined {
  const s = String(raw ?? '').toLowerCase();
  if (!s) return undefined;
  if (/(elec|électr|electr)/.test(s)) return 'electrique';
  if (/(hybr|hev|phev)/.test(s)) return 'hybride';
  if (/(gpl|lpg|gnv|gaz)/.test(s)) return 'gpl';
  if (/(diesel|gazole|go\b)/.test(s)) return 'diesel';
  if (/(essence|petrol|gasoline|sp9|sp95|sp98)/.test(s)) return 'essence';
  return undefined;
}

function mapGearbox(code: unknown, label?: unknown): GearboxType | undefined {
  // Provider sends a single-letter code: M = manuelle, A/S = automatique.
  const c = String(code ?? '').trim().toUpperCase();
  if (c === 'M') return 'manuelle';
  if (c === 'A' || c === 'S') return 'automatique';
  const s = `${code ?? ''} ${label ?? ''}`.toLowerCase();
  if (/(auto|bva|dsg|eat|cvt|s.?tronic|dct|pdk)/.test(s)) return 'automatique';
  if (/(man|bvm|m[ée]canique)/.test(s)) return 'manuelle';
  return undefined;
}

function num(raw: unknown): number | undefined {
  if (raw == null || raw === '') return undefined;
  const n = Number(String(raw).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Convert "DD/MM/YYYY", "DD-MM-YYYY" or "YYYY-MM-DD" to ISO YYYY-MM-DD. */
function toIsoDate(raw: unknown): string | undefined {
  const s = String(raw ?? '').trim();
  if (!s) return undefined;
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const fr = s.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
  if (fr) return `${fr[3]}-${fr[2]}-${fr[1]}`;
  return undefined;
}

const str = (raw: unknown): string | undefined => {
  const s = String(raw ?? '').trim();
  return s || undefined;
};

/**
 * Map a raw provider payload to our normalised result. Tuned for
 * apiplaqueimmatriculation.com field names, with sensible fallbacks so most
 * SIV providers work. Adjust the field names here if you swap providers.
 */
function mapProviderData(d: Record<string, unknown>): PlateLookupResult {
  // date1erCir_us is already ISO; date1erCir_fr is DD-MM-YYYY.
  const firstReg = toIsoDate(
    d.date1erCir_us ?? d.date1erCir_fr ?? d.date1erCir ?? d.dateMiseCirculation
  );
  const year = firstReg ? Number(firstReg.slice(0, 4)) : undefined;

  // Build a richer model label, e.g. "KAMIQ 1.5 TSI".
  const model = [str(d.modele) ?? str(d.model), str(d.version)]
    .filter(Boolean)
    .join(' ')
    .trim();

  return {
    make: str(d.marque),
    model: model || undefined,
    year: year && year > 1990 ? year : undefined,
    first_registration: firstReg,
    // energieNGC / type_moteur are human-readable; `energie` is a numeric code.
    fuel: mapFuel(d.energieNGC ?? d.type_moteur ?? d.carburant),
    // boite_vitesse is a single-letter code; sra_commercial often spells it out.
    gearbox: mapGearbox(d.boite_vitesse ?? d.transmission, d.sra_commercial),
    // puisFiscReelCH = real power in ch, e.g. "150 CH" (puisFisc is fiscal CV).
    power_hp: num(d.puisFiscReelCH ?? d.puissance_din ?? d.puissance_reelle),
    // nb_portes is often "0" (unreliable); num() drops it. nr_passagers = seats.
    doors: num(d.nb_portes ?? d.nbPortes),
    seats: num(d.nr_passagers ?? d.nb_places ?? d.nbPlaces),
    color: str(d.couleur),
  };
}

export async function POST(req: Request) {
  // Gate to authenticated admins (this route is outside the /admin matcher).
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const token = process.env.PLATE_API_TOKEN;
  if (!token) {
    return NextResponse.json(
      {
        error:
          'Recherche par plaque non configurée. Ajoutez PLATE_API_TOKEN dans .env.local.',
      },
      { status: 503 }
    );
  }

  let body: { plate?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  }

  const plate = normalizePlate(body.plate ?? '');
  if (!plate) {
    return NextResponse.json(
      { error: 'Immatriculation manquante.' },
      { status: 400 }
    );
  }
  if (!FR_PLATE.test(plate)) {
    return NextResponse.json(
      { error: 'Format d’immatriculation invalide (attendu : AA-123-AA).' },
      { status: 400 }
    );
  }

  try {
    const url = new URL(PLATE_API_URL);
    url.searchParams.set('immatriculation', plate);
    url.searchParams.set('token', token);
    url.searchParams.set('pays', 'fr');

    const res = await fetch(url, {
      headers: { 'User-Agent': 'cfa-website' },
      // SIV data is stable; never cache per-request between vehicles.
      cache: 'no-store',
    });
    const json = (await res.json()) as Record<string, unknown>;

    // apiplaqueimmatriculation.com wraps the vehicle in `data`, returns
    // code_erreur (200 = OK) and surfaces problems via data.erreur / message.
    const data = (json.data ?? json) as Record<string, unknown>;
    const code = Number(json.code_erreur);
    const errored =
      res.ok === false ||
      (Number.isFinite(code) && code !== 200) ||
      Boolean(str(data?.erreur)) ||
      !str(data?.marque);

    if (errored) {
      const msg =
        str(data?.erreur) ||
        str(json.message) ||
        str(json.error) ||
        'Aucun véhicule trouvé pour cette immatriculation.';
      return NextResponse.json({ error: msg }, { status: 404 });
    }

    return NextResponse.json({ result: mapProviderData(data) });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : 'Service de recherche indisponible.',
      },
      { status: 502 }
    );
  }
}
