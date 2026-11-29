import Link from 'next/link';
import Image from 'next/image';
import { Plus, Pencil, Star, ExternalLink } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { carImageUrl } from '@/lib/cars';
import { formatPrice, formatNumber } from '@/lib/format';
import type { Car } from '@/lib/types';
import { SignOutButton } from '@/components/admin/SignOutButton';
import { DeleteCarButton } from '@/components/admin/DeleteCarButton';
import { Logo } from '@/components/Logo';

export const dynamic = 'force-dynamic';

const STATUS_BADGE: Record<string, string> = {
  disponible: 'bg-emerald-100 text-emerald-700',
  reserve: 'bg-amber-100 text-amber-700',
  vendu: 'bg-slate-200 text-slate-600',
};

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('cars')
    .select('*')
    .order('created_at', { ascending: false });
  const cars = (data ?? []) as Car[];

  return (
    <div>
      <header className="border-b border-line bg-surface">
        <div className="container-x flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo height={34} variant="mark" />
            <span className="font-bold text-primary">Administration</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 text-sm font-medium text-muted hover:text-primary sm:inline-flex"
            >
              <ExternalLink className="h-4 w-4" aria-hidden />
              Voir le site
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="container-x py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-primary">Véhicules</h1>
            <p className="mt-1 text-sm text-muted">
              {formatNumber(cars.length, 'fr')} véhicule(s) au total
            </p>
          </div>
          <Link
            href="/admin/cars/new"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-white transition-colors hover:bg-accent-600"
          >
            <Plus className="h-5 w-5" aria-hidden />
            Ajouter un véhicule
          </Link>
        </div>

        {cars.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
            <p className="text-muted">
              Aucun véhicule. Ajoutez votre premier véhicule.
            </p>
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-primary-50 text-left text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Véhicule</th>
                  <th className="px-4 py-3 font-semibold">Prix</th>
                  <th className="hidden px-4 py-3 font-semibold md:table-cell">
                    Année
                  </th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {cars.map((car) => {
                  const cover = car.images?.[0]
                    ? carImageUrl(car.images[0])
                    : null;
                  const title =
                    car.title_fr || `${car.make} ${car.model}`;
                  return (
                    <tr key={car.id} className="hover:bg-primary-50/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-primary-50">
                            {cover && (
                              <Image
                                src={cover}
                                alt=""
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <p className="flex items-center gap-1.5 font-semibold text-primary">
                              {car.featured && (
                                <Star
                                  className="h-3.5 w-3.5 fill-accent text-accent"
                                  aria-label="En vedette"
                                />
                              )}
                              {title}
                            </p>
                            <p className="text-xs text-muted">
                              {car.make} · {car.model}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-primary">
                        {formatPrice(car.price_eur, 'fr')}
                      </td>
                      <td className="hidden px-4 py-3 text-muted md:table-cell">
                        {car.year}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            STATUS_BADGE[car.status]
                          }`}
                        >
                          {car.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/cars/${car.id}/edit`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary-50"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden />
                            Modifier
                          </Link>
                          <DeleteCarButton
                            id={car.id}
                            images={car.images}
                            label={title}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
