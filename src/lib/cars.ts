import { unstable_cache } from 'next/cache';

import { createPublicClient } from '@/lib/supabase/public';
import { filterCars, type CarFilters } from '@/lib/car-filters';
import type { Car } from '@/lib/types';

// Re-exported for server-side callers that already import from this module.
export { carImageUrl } from '@/lib/image';
export type { CarFilters } from '@/lib/car-filters';

/** Cache tag for the inventory — invalidated by the admin server actions. */
export const CARS_TAG = 'cars';

/** True when Supabase env vars are present (lets the app build without creds). */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * The whole inventory in ONE cached query. Every public read below derives
 * from it, so page renders, sitemap, llms.txt, metadata and /api/cars/sold
 * don't hit Supabase. The cache is refreshed when the admin creates/updates/
 * deletes a car (updateTag in admin/actions.ts), with a daily safety-net
 * revalidation.
 */
const getCachedInventory = unstable_cache(
  async (): Promise<Car[]> => {
    const { data, error } = await createPublicClient()
      .from('cars')
      .select('*')
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false });
    // Throw rather than return [] so a transient error is never cached.
    if (error) throw new Error(`getInventory: ${error.message}`);
    return (data ?? []) as Car[];
  },
  ['cars-inventory'],
  { tags: [CARS_TAG], revalidate: 86400 }
);

/** Checked outside the cache so a missing config never caches an empty stock. */
async function getInventory(): Promise<Car[]> {
  return isSupabaseConfigured() ? getCachedInventory() : [];
}

/**
 * Public listing (and home page, llms.txt) — never returns sold cars. Sold
 * cars are paged in on demand via getSoldCarsPage().
 */
export async function getCars(filters: CarFilters = {}): Promise<Car[]> {
  const cars = (await getInventory()).filter((c) => c.status !== 'vendu');
  return filterCars(cars, filters);
}

export async function countSoldCars(): Promise<number> {
  return (await getInventory()).filter((c) => c.status === 'vendu').length;
}

/**
 * One page of sold cars, loaded on demand from /api/cars/sold. Served from the
 * cached inventory, so paging never queries Supabase. Most recently updated
 * (i.e. most recently marked sold) first.
 */
export async function getSoldCarsPage(
  filters: CarFilters,
  offset: number,
  limit: number
): Promise<{ cars: Car[]; total: number }> {
  const sold = filterCars(
    (await getInventory()).filter((c) => c.status === 'vendu'),
    filters
  ).sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''));
  return { cars: sold.slice(offset, offset + limit), total: sold.length };
}

export async function getFeaturedCars(limit = 6): Promise<Car[]> {
  return (await getCars()).slice(0, limit);
}

export async function getCarBySlug(slug: string): Promise<Car | null> {
  return (await getInventory()).find((c) => c.slug === slug) ?? null;
}

export async function getAllSlugs(): Promise<string[]> {
  return (await getInventory()).map((c) => c.slug);
}

/** Distinct makes for building the filter dropdown. */
export async function getMakes(): Promise<string[]> {
  return [...new Set((await getCars()).map((c) => c.make))].sort();
}
