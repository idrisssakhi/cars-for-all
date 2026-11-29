import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/**
 * Cookieless Supabase client for PUBLIC reads (anon/publishable key).
 * Safe to use in generateStaticParams / generateMetadata / ISR data fetching,
 * where the request-scoped cookie client isn't available.
 */
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
