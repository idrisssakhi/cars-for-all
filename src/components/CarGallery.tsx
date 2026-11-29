'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { carImageUrl } from '@/lib/image';
import { Logo } from './Logo';

export function CarGallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const urls = images.map(carImageUrl);
  const count = urls.length;

  const go = useCallback(
    (dir: number) => setActive((i) => (i + dir + count) % count),
    [count]
  );

  // Lock body scroll + wire keyboard nav while the lightbox is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, go]);

  if (count === 0) {
    return (
      <div className="grid aspect-[16/10] place-items-center rounded-2xl bg-primary-50 p-12 opacity-40">
        <Logo height={64} />
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-primary-50"
        aria-label={`${alt} — agrandir`}
      >
        <Image
          src={urls[active]}
          alt={`${alt} — ${active + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover"
        />
        <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity group-hover:bg-black/70">
          <Maximize2 className="h-3.5 w-3.5" aria-hidden />
          {count > 1 && (
            <span>
              {active + 1}/{count}
            </span>
          )}
        </span>
      </button>

      {count > 1 && (
        <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
          {urls.map((u, i) => (
            <button
              key={u}
              type="button"
              onClick={() => setActive(i)}
              className={`relative aspect-[4/3] w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-colors ${
                i === active ? 'border-accent' : 'border-transparent'
              }`}
              aria-label={`${alt} — ${i + 1}`}
            >
              <Image src={u} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <Lightbox
            urls={urls}
            alt={alt}
            active={active}
            count={count}
            reduce={!!reduce}
            onClose={() => setOpen(false)}
            onNav={go}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Lightbox({
  urls,
  alt,
  active,
  count,
  reduce,
  onClose,
  onNav,
}: {
  urls: string[];
  alt: string;
  active: number;
  count: number;
  reduce: boolean;
  onClose: () => void;
  onNav: (dir: number) => void;
}) {
  const touchX = useRef<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50) onNav(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={alt}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute end-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        aria-label="Fermer"
      >
        <X className="h-6 w-6" aria-hidden />
      </button>

      {count > 1 && (
        <span className="absolute top-5 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white">
          {active + 1} / {count}
        </span>
      )}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNav(-1);
            }}
            className="absolute start-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:start-6"
            aria-label="Image précédente"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNav(1);
            }}
            className="absolute end-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:end-6"
            aria-label="Image suivante"
          >
            <ChevronRight className="h-6 w-6" aria-hidden />
          </button>
        </>
      )}

      <div
        className="relative h-full max-h-[85vh] w-full max-w-[92vw]"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <Image
          key={active}
          src={urls[active]}
          alt={`${alt} — ${active + 1}`}
          fill
          sizes="92vw"
          className="object-contain"
          priority
        />
      </div>
    </motion.div>
  );
}
