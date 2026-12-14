import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

const hasValidUrl =
  rawUrl.startsWith('https://') &&
  !rawUrl.includes('YOUR_PROJECT_ID') &&
  rawUrl.includes('.');
const hasValidKey =
  rawAnonKey.length >= 20 && !rawAnonKey.includes('YOUR_SUPABASE_ANON_KEY');

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return hasValidUrl && hasValidKey;
}

export function getSupabaseRestConfig(): { url: string; anonKey: string } | null {
  if (!isSupabaseConfigured()) return null;
  return {
    url: rawUrl.replace(/\/+$/, ''),
    anonKey: rawAnonKey,
  };
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 30,
        },
      },
    });
  }
  return cachedClient;
}
