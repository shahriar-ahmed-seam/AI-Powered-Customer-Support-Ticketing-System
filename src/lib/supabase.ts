import { createBrowserClient } from '@supabase/ssr';
import type { Database } from './database.types';

export type SupabaseBrowserClient = ReturnType<typeof createBrowserClient<Database>>;

// Browser-side Supabase client
export function createClient(): SupabaseBrowserClient {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Singleton for client components
let browserClient: SupabaseBrowserClient | null = null;

export function getSupabaseBrowserClient(): SupabaseBrowserClient {
  if (!browserClient) {
    browserClient = createClient();
  }
  return browserClient;
}
