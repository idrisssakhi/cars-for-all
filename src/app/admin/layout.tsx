import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { fontVariables } from '@/lib/fonts';

export const metadata: Metadata = {
  title: 'Administration — Cars For All by Picee',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fr"
      dir="ltr"
      data-scroll-behavior="smooth"
      className={fontVariables}
    >
      <body className="min-h-screen bg-canvas text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
