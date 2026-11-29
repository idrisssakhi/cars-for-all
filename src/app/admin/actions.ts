'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { CARS_TAG } from '@/lib/cars';
import { buildSlug } from '@/lib/format';
import type { CarInput } from '@/lib/types';

/**
 * Returns an authenticated Supabase client, or redirects to login.
 * Writes go through the admin's own session — RLS already restricts
 * insert/update/delete to authenticated users, so no service-role key needed.
 */
async function getAdminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  return supabase;
}

function revalidateCars() {
  updateTag(CARS_TAG); // drop the cached inventory query (lib/cars.ts)
  revalidatePath('/', 'layout'); // refresh public listing in both locales
  revalidatePath('/admin');
}

export async function createCar(input: CarInput) {
  const supabase = await getAdminClient();

  const slug = buildSlug(
    input.make,
    input.model,
    input.year,
    crypto.randomUUID()
  );

  const { error } = await supabase.from('cars').insert({ ...input, slug });
  if (error) return { ok: false, error: error.message };

  revalidateCars();
  return { ok: true };
}

export async function updateCar(id: string, input: CarInput) {
  const supabase = await getAdminClient();

  // Don't overwrite the slug on edit — keep the original permalink.
  const { slug: _slug, ...rest } = input;
  void _slug;
  const { error } = await supabase.from('cars').update(rest).eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidateCars();
  return { ok: true };
}

export async function deleteCar(id: string, images: string[] = []) {
  const supabase = await getAdminClient();

  if (images.length) {
    await supabase.storage.from('car-images').remove(images);
  }
  const { error } = await supabase.from('cars').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidateCars();
  return { ok: true };
}
