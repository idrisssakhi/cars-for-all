import type { Car } from '@/lib/types';

/** Client-safe filtering helpers shared by the server data layer and CarList. */

export interface CarFilters {
  make?: string;
  fuel?: string;
  gearbox?: string;
  maxPrice?: number;
  minYear?: number;
  exportDz?: boolean;
  q?: string;
}

/** Sold cars are hidden from the listing and paged in this many at a time. */
export const SOLD_PAGE_SIZE = 12;

/** The fields a CarCard needs — keeps the listing payload sent to the browser small. */
export type CarSummary = Pick<
  Car,
  | 'id'
  | 'slug'
  | 'make'
  | 'model'
  | 'year'
  | 'price_eur'
  | 'price_ht'
  | 'vat_recoverable'
  | 'mileage_km'
  | 'fuel'
  | 'gearbox'
  | 'title_fr'
  | 'title_ar'
  | 'images'
  | 'featured'
  | 'export_dz'
  | 'status'
>;

export function toSummary(car: Car): CarSummary {
  return {
    id: car.id,
    slug: car.slug,
    make: car.make,
    model: car.model,
    year: car.year,
    price_eur: car.price_eur,
    price_ht: car.price_ht,
    vat_recoverable: car.vat_recoverable,
    mileage_km: car.mileage_km,
    fuel: car.fuel,
    gearbox: car.gearbox,
    title_fr: car.title_fr,
    title_ar: car.title_ar,
    images: car.images.slice(0, 1), // cards only show the cover photo
    featured: car.featured,
    export_dz: car.export_dz,
    status: car.status,
  };
}

export function filterCars<T extends CarSummary>(cars: T[], f: CarFilters): T[] {
  const q = f.q?.trim().toLowerCase();
  return cars.filter(
    (car) =>
      (!f.make || car.make === f.make) &&
      (!f.fuel || car.fuel === f.fuel) &&
      (!f.gearbox || car.gearbox === f.gearbox) &&
      (!f.maxPrice || car.price_eur <= f.maxPrice) &&
      (!f.minYear || car.year >= f.minYear) &&
      (!f.exportDz || car.export_dz) &&
      (!q ||
        car.make.toLowerCase().includes(q) ||
        car.model.toLowerCase().includes(q))
  );
}
