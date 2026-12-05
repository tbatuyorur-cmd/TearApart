// Supabase istemcisi. Yalnızca sunucuda kullanılır: service_role anahtarı RLS'i atlar, tarayıcıya asla gitmemeli.
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

let istemci: SupabaseClient | undefined;

export function db(): SupabaseClient {
  if (istemci) return istemci;
  const url = process.env.SUPABASE_URL;
  const anahtar = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !anahtar) throw new Error('SUPABASE_URL ve SUPABASE_SERVICE_KEY backend/.env içinde tanımlı olmalı.');
  istemci = createClient(url, anahtar, { auth: { persistSession: false, autoRefreshToken: false } });
  return istemci;
}

// Postgres hata kodları: https://www.postgresql.org/docs/current/errcodes-appendix.html
export const YABANCI_ANAHTAR_YOK = '23503';
