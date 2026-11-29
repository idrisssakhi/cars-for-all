'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

import type { CarInput } from '@/lib/types';
import { CarForm } from '@/components/admin/CarForm';

// Browser-only (pdf.js): keeping it out of SSR also keeps pdf.js out of the
// Cloudflare Worker bundle.
const InspectionImport = dynamic(
  () => import('@/components/admin/InspectionImport').then((m) => m.InspectionImport),
  { ssr: false }
);

/** New-car page body: optional PDF import that pre-fills the car form. */
export function NewCarEditor() {
  const [draft, setDraft] = useState<{ key: number; values: Partial<CarInput> }>();

  return (
    <>
      <InspectionImport
        onImport={(values) => setDraft((d) => ({ key: (d?.key ?? 0) + 1, values }))}
      />
      {/* Remount so the uncontrolled inputs pick up the imported defaults. */}
      <CarForm key={draft?.key ?? 0} draft={draft?.values} />
    </>
  );
}
