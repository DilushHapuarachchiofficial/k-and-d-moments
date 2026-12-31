import { createClient } from '@supabase/supabase-js';

/**
 * Server-only Supabase client using the SERVICE_ROLE key.
 * NEVER import this file inside src/ or expose SUPABASE_SERVICE_ROLE_KEY to the browser.
 */
export function getSupabaseAdmin() {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim().replace(/^["']|["']$/g, '');

  if (!url || !serviceKey) {
    throw new Error('Server database configuration is incomplete.');
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
