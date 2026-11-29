'use client';

import { useState, useTransition } from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { deleteCar } from '@/app/admin/actions';

export function DeleteCarButton({
  id,
  images,
  label,
}: {
  id: string;
  images: string[];
  label: string;
}) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function onDelete() {
    startTransition(async () => {
      await deleteCar(id, images);
    });
  }

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={onDelete}
          disabled={pending}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-600 disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
          )}
          Confirmer
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="cursor-pointer rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-primary-50"
        >
          Annuler
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      aria-label={`Supprimer ${label}`}
      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent-50"
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden />
      Supprimer
    </button>
  );
}
