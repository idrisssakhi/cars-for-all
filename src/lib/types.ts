export type FuelType = 'essence' | 'diesel' | 'hybride' | 'electrique' | 'gpl';
export type GearboxType = 'manuelle' | 'automatique';
export type CarStatus = 'disponible' | 'reserve' | 'vendu';

export interface Car {
  id: string;
  created_at: string;
  updated_at: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  immatriculation: string | null; // plaque d'immatriculation (SIV)
  first_registration: string | null; // ISO date (YYYY-MM-DD)
  price_eur: number; // prix TTC
  price_ht: number | null; // prix HT (si TVA récupérable)
  vat_recoverable: boolean; // TVA récupérable

  mileage_km: number;
  fuel: FuelType;
  gearbox: GearboxType;
  power_hp: number | null;
  doors: number | null;
  seats: number | null;
  color: string | null;
  location: string | null;
  title_fr: string | null;
  title_ar: string | null;
  description_fr: string | null;
  description_ar: string | null;
  images: string[];
  featured: boolean;
  export_dz: boolean;
  status: CarStatus;
}

/** Shape used by the admin create/update form. */
export type CarInput = Omit<Car, 'id' | 'created_at' | 'updated_at'>;

/**
 * Normalised result of an immatriculation (licence plate) lookup, mapped to
 * the car fields the admin form can auto-fill. All fields are optional — the
 * provider may not return everything.
 */
export interface PlateLookupResult {
  make?: string;
  model?: string;
  year?: number;
  first_registration?: string; // ISO date (YYYY-MM-DD)
  fuel?: FuelType;
  gearbox?: GearboxType;
  power_hp?: number;
  doors?: number;
  seats?: number;
  color?: string;
}

export const FUEL_TYPES: FuelType[] = [
  'essence',
  'diesel',
  'hybride',
  'electrique',
  'gpl',
];
export const GEARBOX_TYPES: GearboxType[] = ['manuelle', 'automatique'];
export const CAR_STATUSES: CarStatus[] = ['disponible', 'reserve', 'vendu'];
