import Image from 'next/image';
import logoFull from '@/assets/logo_cfa_principal.png';
import logoFullOnDark from '@/assets/logo_cfa_secondaire.png';
import mark from '@/assets/mark_cfa_principal.png';
import markOnDark from '@/assets/mark_cfa_secondaire.png';
import { SITE } from '@/lib/site';

/**
 * The Cars For All by Picee brand logo (src: brand/cfa-logo-sheet.jpg).
 *
 * - `variant="mark"` — car swoosh + CFA letters only. Use at small sizes
 *   (header) where the "CARS FOR ALL BYPICEE" wordmark would be unreadable.
 * - `variant="full"` — mark + wordmark (footer, login, placeholders).
 *
 * `onDark` swaps black parts to white (the brand's black-background variant);
 * the navy "A" stays navy.
 */
export function Logo({
  height = 36,
  onDark = false,
  variant = 'full',
  priority = false,
  className,
}: {
  /** Rendered height in px; width scales automatically. */
  height?: number;
  onDark?: boolean;
  variant?: 'full' | 'mark';
  priority?: boolean;
  className?: string;
}) {
  const src =
    variant === 'mark'
      ? onDark
        ? markOnDark
        : mark
      : onDark
        ? logoFullOnDark
        : logoFull;
  return (
    <Image
      src={src}
      alt={SITE.name}
      priority={priority}
      sizes="320px"
      style={{ height, width: 'auto' }}
      className={className}
    />
  );
}
