import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { NewCarEditor } from '@/components/admin/NewCarEditor';

export const dynamic = 'force-dynamic';

export default function NewCarPage() {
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
        Ajouter un véhicule
      </h1>
      <NewCarEditor />
    </div>
  );
}
