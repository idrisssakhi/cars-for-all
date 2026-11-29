'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Loader2, Upload, X, Save, Languages, Search } from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { carImageUrl } from '@/lib/image';
import { compressImage, uploadCarImage } from '@/lib/car-images';
import { createCar, updateCar } from '@/app/admin/actions';
import {
  FUEL_TYPES,
  GEARBOX_TYPES,
  CAR_STATUSES,
  type Car,
  type CarInput,
  type PlateLookupResult,
} from '@/lib/types';

const FUEL_LABELS: Record<string, string> = {
  essence: 'Essence',
  diesel: 'Diesel',
  hybride: 'Hybride',
  electrique: 'Électrique',
  gpl: 'GPL',
};

// TVA France — used to derive HT ⇄ TTC automatically in the price fields.
const VAT_RATE = 0.2;
// Prices are whole euros only (no decimals on TTC / HT).
const roundEuro = (n: number) => Math.round(n);

export function CarForm({
  car,
  draft,
}: {
  /** Existing car → edit mode. */
  car?: Car;
  /** New car pre-filled from an inspection report import. */
  draft?: Partial<CarInput>;
}) {
  // Form defaults: the saved car when editing, else the imported draft.
  const initial: Partial<CarInput> | undefined = car ?? draft;
  const router = useRouter();
  const supabase = createClient();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<string[]>(initial?.images ?? []);

  // Price fields are controlled so HT and TTC can be derived from each other.
  const [priceTtc, setPriceTtc] = useState(
    initial?.price_eur != null ? String(initial.price_eur) : ''
  );
  const [priceHt, setPriceHt] = useState(
    initial?.price_ht != null ? String(initial.price_ht) : ''
  );

  // Typing the TTC price fills the HT price (and vice-versa) at 20% VAT.
  function onTtcChange(value: string) {
    setPriceTtc(value);
    const n = Number(value);
    setPriceHt(value !== '' && n > 0 ? String(roundEuro(n / (1 + VAT_RATE))) : '');
  }

  function onHtChange(value: string) {
    setPriceHt(value);
    const n = Number(value);
    if (value !== '' && n > 0) setPriceTtc(String(roundEuro(n * (1 + VAT_RATE))));
  }

  const vatAmount =
    priceTtc !== '' && priceHt !== '' && Number(priceTtc) > 0
      ? roundEuro(Number(priceTtc) - Number(priceHt))
      : null;

  // Immatriculation lookup: fetch vehicle specs and fill the form.
  const formRef = useRef<HTMLFormElement>(null);
  const [plate, setPlate] = useState(initial?.immatriculation ?? '');
  const [lookingUp, setLookingUp] = useState(false);

  /** Set an uncontrolled form field by name, skipping empty values. */
  function setField(name: string, value: string | undefined) {
    if (!value) return;
    const el = formRef.current?.elements.namedItem(name) as
      | HTMLInputElement
      | HTMLSelectElement
      | null;
    if (el) el.value = value;
  }

  function applyLookup(r: PlateLookupResult) {
    setField('make', r.make);
    setField('model', r.model);
    setField('year', r.year ? String(r.year) : undefined);
    setField('first_registration', r.first_registration);
    setField('fuel', r.fuel);
    setField('gearbox', r.gearbox);
    setField('power_hp', r.power_hp ? String(r.power_hp) : undefined);
    setField('doors', r.doors ? String(r.doors) : undefined);
    setField('seats', r.seats ? String(r.seats) : undefined);
    setField('color', r.color);
  }

  async function lookupPlate() {
    if (!plate.trim()) return;
    setLookingUp(true);
    setError(null);
    try {
      const res = await fetch('/api/plate-lookup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ plate }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Échec de la recherche');
      applyLookup(json.result as PlateLookupResult);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Échec de la recherche par plaque'
      );
    } finally {
      setLookingUp(false);
    }
  }

  // Bilingual text fields are controlled so the FR→AR auto-translate can fill them.
  const [titleFr, setTitleFr] = useState(initial?.title_fr ?? '');
  const [titleAr, setTitleAr] = useState(initial?.title_ar ?? '');
  const [descFr, setDescFr] = useState(initial?.description_fr ?? '');
  const [descAr, setDescAr] = useState(initial?.description_ar ?? '');
  const [translating, setTranslating] = useState(false);

  async function translate(text: string): Promise<string> {
    if (!text.trim()) return '';
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text, from: 'fr', to: 'ar' }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? 'Échec de la traduction');
    return json.translatedText as string;
  }

  async function translateToArabic() {
    setTranslating(true);
    setError(null);
    try {
      const [tAr, dAr] = await Promise.all([translate(titleFr), translate(descFr)]);
      if (tAr) setTitleAr(tAr);
      if (dAr) setDescAr(dAr);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Échec de la traduction automatique'
      );
    } finally {
      setTranslating(false);
    }
  }

  async function handleUpload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const { blob, ext } = await compressImage(file);
        const path = await uploadCarImage(supabase, blob, ext);
        uploaded.push(path);
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Échec du téléversement');
    } finally {
      setUploading(false);
    }
  }

  async function removeImage(path: string) {
    setImages((prev) => prev.filter((p) => p !== path));
    // best-effort cleanup of the storage object
    await supabase.storage.from('car-images').remove([path]);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const priceHt = fd.get('price_ht') ? Number(fd.get('price_ht')) : null;

    const input: CarInput = {
      slug: car?.slug ?? '',
      make: String(fd.get('make') ?? '').trim(),
      model: String(fd.get('model') ?? '').trim(),
      year: Number(fd.get('year')),
      immatriculation:
        (String(fd.get('immatriculation') ?? '')
          .trim()
          .toUpperCase() || null) as string | null,
      first_registration:
        (String(fd.get('first_registration') ?? '').trim() || null) as
          | string
          | null,
      price_eur: Number(fd.get('price_eur')),
      // Filling an HT price marks the car as "TVA récupérable".
      price_ht: priceHt,
      vat_recoverable: priceHt != null && priceHt > 0,
      mileage_km: Number(fd.get('mileage_km') ?? 0),
      fuel: fd.get('fuel') as CarInput['fuel'],
      gearbox: fd.get('gearbox') as CarInput['gearbox'],
      power_hp: fd.get('power_hp') ? Number(fd.get('power_hp')) : null,
      doors: fd.get('doors') ? Number(fd.get('doors')) : null,
      seats: fd.get('seats') ? Number(fd.get('seats')) : null,
      color: (String(fd.get('color') ?? '').trim() || null) as string | null,
      location:
        (String(fd.get('location') ?? '').trim() || 'France') as string | null,
      title_fr: (String(fd.get('title_fr') ?? '').trim() || null) as
        | string
        | null,
      title_ar: (String(fd.get('title_ar') ?? '').trim() || null) as
        | string
        | null,
      description_fr: (String(fd.get('description_fr') ?? '').trim() ||
        null) as string | null,
      description_ar: (String(fd.get('description_ar') ?? '').trim() ||
        null) as string | null,
      images,
      featured: fd.get('featured') === 'on',
      export_dz: fd.get('export_dz') === 'on',
      status: fd.get('status') as CarInput['status'],
    };

    if (!input.make || !input.model || !input.year || !input.price_eur) {
      setError('Marque, modèle, année et prix sont obligatoires.');
      return;
    }

    startTransition(async () => {
      const res = car
        ? await updateCar(car.id, input)
        : await createCar(input);
      if (!res.ok) {
        setError(res.error ?? 'Une erreur est survenue.');
        return;
      }
      router.push('/admin');
      router.refresh();
    });
  }

  const field =
    'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary';
  const label = 'mb-1 block text-sm font-medium text-primary';

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-8">
      {/* Identity */}
      <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
        <h2 className="mb-4 text-lg font-bold text-primary">Identité</h2>

        {/* Plate lookup — auto-fills the specs below from the immatriculation. */}
        <div className="mb-5 rounded-xl border border-line bg-primary-50/40 p-4">
          <label className={label} htmlFor="immatriculation">
            Immatriculation
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="immatriculation"
              name="immatriculation"
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  lookupPlate();
                }
              }}
              className={`${field} max-w-xs font-mono tracking-wider uppercase`}
              placeholder="AA-123-AA"
            />
            <button
              type="button"
              onClick={lookupPlate}
              disabled={lookingUp || !plate.trim()}
              title="Récupérer les caractéristiques du véhicule depuis l’immatriculation"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {lookingUp ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <Search className="h-4 w-4" aria-hidden />
              )}
              Récupérer les infos
            </button>
          </div>
          <p className="mt-1.5 text-xs text-muted">
            Remplit automatiquement marque, modèle, mise en circulation,
            carburant, boîte, puissance… Vérifiez puis ajustez si besoin.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={label} htmlFor="make">
              Marque *
            </label>
            <input
              id="make"
              name="make"
              defaultValue={initial?.make}
              required
              className={field}
              placeholder="Renault"
            />
          </div>
          <div>
            <label className={label} htmlFor="model">
              Modèle *
            </label>
            <input
              id="model"
              name="model"
              defaultValue={initial?.model}
              required
              className={field}
              placeholder="Clio V"
            />
          </div>
          <div>
            <label className={label} htmlFor="year">
              Année *
            </label>
            <input
              id="year"
              name="year"
              type="number"
              min={1990}
              max={2030}
              defaultValue={initial?.year ?? 2020}
              required
              className={field}
            />
          </div>
          <div>
            <label className={label} htmlFor="first_registration">
              1ère mise en circulation
            </label>
            <input
              id="first_registration"
              name="first_registration"
              type="date"
              defaultValue={initial?.first_registration ?? ''}
              className={`${field} cursor-pointer`}
            />
          </div>
          <div>
            <label className={label} htmlFor="title_fr">
              Titre (FR)
            </label>
            <input
              id="title_fr"
              name="title_fr"
              value={titleFr}
              onChange={(e) => setTitleFr(e.target.value)}
              className={field}
              placeholder="Renault Clio V — Full options"
            />
          </div>
          <div dir="rtl">
            <label className={label} htmlFor="title_ar">
              العنوان (AR)
            </label>
            <input
              id="title_ar"
              name="title_ar"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              className={`${field} font-[family-name:var(--font-readex)]`}
              placeholder="رينو كليو 5"
            />
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
        <h2 className="mb-4 text-lg font-bold text-primary">Caractéristiques</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={label} htmlFor="price_eur">
              Prix TTC (€) *
            </label>
            <input
              id="price_eur"
              name="price_eur"
              type="number"
              min={0}
              step={1}
              value={priceTtc}
              onChange={(e) => onTtcChange(e.target.value)}
              required
              className={field}
            />
            <p className="mt-1 text-xs text-muted">
              Calcule automatiquement le prix HT (TVA {VAT_RATE * 100} %).
            </p>
          </div>
          <div>
            <label className={label} htmlFor="price_ht">
              Prix HT (€){' '}
              <span className="font-normal text-muted">
                — TVA récupérable
              </span>
            </label>
            <input
              id="price_ht"
              name="price_ht"
              type="number"
              min={0}
              step={1}
              value={priceHt}
              onChange={(e) => onHtChange(e.target.value)}
              className={field}
            />
            <p className="mt-1 text-xs text-muted">
              {vatAmount != null ? (
                <>TVA {VAT_RATE * 100} % : {vatAmount.toLocaleString('fr-FR')} €. </>
              ) : null}
              Renseigné → le véhicule est marqué « TVA récupérable » et les prix
              HT &amp; TTC sont affichés. Vide → « TVA non récupérable ».
            </p>
          </div>
          <div>
            <label className={label} htmlFor="mileage_km">
              Kilométrage
            </label>
            <input
              id="mileage_km"
              name="mileage_km"
              type="number"
              min={0}
              defaultValue={initial?.mileage_km ?? 0}
              className={field}
            />
          </div>
          <div>
            <label className={label} htmlFor="fuel">
              Carburant
            </label>
            <select
              id="fuel"
              name="fuel"
              defaultValue={initial?.fuel ?? 'essence'}
              className={`${field} cursor-pointer`}
            >
              {FUEL_TYPES.map((f) => (
                <option key={f} value={f}>
                  {FUEL_LABELS[f]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="gearbox">
              Boîte
            </label>
            <select
              id="gearbox"
              name="gearbox"
              defaultValue={initial?.gearbox ?? 'manuelle'}
              className={`${field} cursor-pointer`}
            >
              {GEARBOX_TYPES.map((g) => (
                <option key={g} value={g}>
                  {g === 'manuelle' ? 'Manuelle' : 'Automatique'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="power_hp">
              Puissance (ch)
            </label>
            <input
              id="power_hp"
              name="power_hp"
              type="number"
              min={0}
              defaultValue={initial?.power_hp ?? ''}
              className={field}
            />
          </div>
          <div>
            <label className={label} htmlFor="doors">
              Portes
            </label>
            <input
              id="doors"
              name="doors"
              type="number"
              min={0}
              defaultValue={initial?.doors ?? ''}
              className={field}
            />
          </div>
          <div>
            <label className={label} htmlFor="seats">
              Places
            </label>
            <input
              id="seats"
              name="seats"
              type="number"
              min={0}
              defaultValue={initial?.seats ?? ''}
              className={field}
            />
          </div>
          <div>
            <label className={label} htmlFor="color">
              Couleur
            </label>
            <input
              id="color"
              name="color"
              defaultValue={initial?.color ?? ''}
              className={field}
              placeholder="Gris métallisé"
            />
          </div>
          <div>
            <label className={label} htmlFor="location">
              Localisation
            </label>
            <input
              id="location"
              name="location"
              defaultValue={initial?.location ?? 'France'}
              className={field}
            />
          </div>
        </div>
      </section>

      {/* Descriptions */}
      <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-primary">Descriptions</h2>
          <button
            type="button"
            onClick={translateToArabic}
            disabled={translating || (!titleFr.trim() && !descFr.trim())}
            title="Remplir le titre et la description en arabe à partir du français"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {translating ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Languages className="h-4 w-4" aria-hidden />
            )}
            Traduire FR → AR
          </button>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label className={label} htmlFor="description_fr">
              Description (FR)
            </label>
            <textarea
              id="description_fr"
              name="description_fr"
              rows={6}
              value={descFr}
              onChange={(e) => setDescFr(e.target.value)}
              className={field}
            />
          </div>
          <div dir="rtl">
            <label className={label} htmlFor="description_ar">
              الوصف (AR)
            </label>
            <textarea
              id="description_ar"
              name="description_ar"
              rows={6}
              value={descAr}
              onChange={(e) => setDescAr(e.target.value)}
              className={`${field} font-[family-name:var(--font-readex)]`}
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted">
          Traduction automatique (MyMemory) — vérifiez et ajustez le texte arabe
          si nécessaire.
        </p>
      </section>

      {/* Images */}
      <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
        <h2 className="mb-1 text-lg font-bold text-primary">Photos</h2>
        <p className="mb-4 text-sm text-muted">
          La première photo sert de couverture.
        </p>

        {images.length > 0 && (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((path, i) => (
              <div
                key={path}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-primary-50"
              >
                <Image
                  src={carImageUrl(path)}
                  alt=""
                  fill
                  sizes="200px"
                  className="object-cover"
                />
                {i === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">
                    Couverture
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(path)}
                  className="absolute right-2 top-2 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Supprimer la photo"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
            ))}
          </div>
        )}

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line px-4 py-6 text-sm font-medium text-muted transition-colors hover:border-primary hover:text-primary">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : (
            <Upload className="h-5 w-5" aria-hidden />
          )}
          {uploading ? 'Téléversement…' : 'Ajouter des photos'}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={uploading}
            onChange={(e) => handleUpload(e.target.files)}
          />
        </label>
      </section>

      {/* Status & flags */}
      <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
        <h2 className="mb-4 text-lg font-bold text-primary">Statut</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={label} htmlFor="status">
              Disponibilité
            </label>
            <select
              id="status"
              name="status"
              defaultValue={initial?.status ?? 'disponible'}
              className={`${field} cursor-pointer`}
            >
              {CAR_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-primary">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={initial?.featured ?? false}
              className="h-4 w-4 cursor-pointer accent-accent"
            />
            En vedette (page d’accueil)
          </label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-primary">
            <input
              type="checkbox"
              name="export_dz"
              defaultChecked={initial?.export_dz ?? true}
              className="h-4 w-4 cursor-pointer accent-accent"
            />
            Éligible export Algérie
          </label>
        </div>
      </section>

      {error && (
        <p className="rounded-xl bg-accent-50 px-4 py-3 text-sm text-accent-600">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending || uploading}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-white transition-colors hover:bg-accent-600 disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : (
            <Save className="h-5 w-5" aria-hidden />
          )}
          {car ? 'Enregistrer' : 'Ajouter le véhicule'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin')}
          className="cursor-pointer rounded-full border border-line px-6 py-3 font-medium text-primary transition-colors hover:bg-primary-50"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
