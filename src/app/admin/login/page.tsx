'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Logo } from '@/components/Logo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    router.replace('/admin');
    router.refresh();
  }

  const field =
    'w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition-colors focus:border-primary';

  return (
    <div className="grid min-h-screen place-items-center bg-primary px-4">
      <div className="w-full max-w-sm rounded-2xl bg-surface p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <Logo height={64} />
          <div>
            <p className="font-extrabold leading-none text-primary">
              Administration
            </p>
            <p className="text-xs text-muted">Cars For All by Picee</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-primary">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`mt-1 ${field}`}
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="text-sm font-medium text-primary"
            >
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`mt-1 ${field}`}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-accent-50 px-3 py-2 text-sm text-accent-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 font-semibold text-white transition-colors hover:bg-accent-600 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
            ) : (
              <Lock className="h-5 w-5" aria-hidden />
            )}
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}
