import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

function isValidSupabaseConfig(url, key) {
  if (!url || !key) return false;
  if (url.includes('YOUR-PROJECT-ID') || key.includes('YOUR-PUBLISHABLE')) return false;
  return /^https:\/\/[a-z0-9-]+\.supabase\.co/i.test(url);
}

export const isSupabaseConfigured = isValidSupabaseConfig(supabaseUrl, supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
