import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import type { Car } from '@/lib/types';
import { CarForm } from '@/components/admin/CarForm';

export const dynamic = 'force-dynamic';

export default async function EditCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from('cars')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!data) notFound();
  const car = data as Car;

  return (
    <div className="container-x py-10">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Retour
      </Link>
      <h1 className="mb-8 mt-4 text-2xl font-extrabold text-primary">
        Modifier — {car.title_fr || `${car.make} ${car.model}`}
      </h1>
      <CarForm car={car} />
    </div>
  );
}
