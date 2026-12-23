import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

const isPlaceholder = (value: string) => value === '' || /your[-_ ]/i.test(value);

/** False when .env is missing or still holds the example values; the app then runs on the local demo store. */
export const isSupabaseConfigured =
  !isPlaceholder(url) && !isPlaceholder(anonKey) && /^https?:\/\//.test(url);

export const supabase = isSupabaseConfigured ? createClient<Database>(url, anonKey) : null;
