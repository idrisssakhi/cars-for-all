import type { ReactNode } from 'react';

/**
 * Signature detail: a car fact (year, mileage, fuel) set as a French number
 * plate, blue "F" band on the left. A plate is a physical object, so it is
 * not mirrored in Arabic.
 */
export function Plate({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <span
      dir="ltr"
      className="inline-flex h-6 items-stretch overflow-hidden rounded-[4px] border border-ink/15 bg-white text-xs leading-none text-ink"
    >
      <span
        aria-hidden
        className="flex w-3.5 shrink-0 items-end justify-center bg-accent pb-[3px] font-mono text-[8px] text-white"
      >
        F
      </span>
      <span className="flex items-center px-1.5 font-mono tabular-nums">
        {label && <span className="sr-only">{label} </span>}
        <bdi>{children}</bdi>
      </span>
    </span>
  );
}
