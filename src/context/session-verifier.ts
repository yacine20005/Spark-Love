import { createClient, isAuthSessionMissingError } from '@supabase/supabase-js';

export function createSessionVerifier(url: string, key: string, fetcher?: typeof fetch) {
  // Auth's getUser can clear its own session on session_not_found; isolate that side effect.
  const { auth } = createClient(url, key, {
    auth: { storageKey: 'spark-love-session-verifier', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    ...(fetcher && { global: { fetch: fetcher } }),
  });
  return async (token: string) => {
    const { error } = await auth.getUser(token);
    return { error: isAuthSessionMissingError(error) ? { status: 401 } : error };
  };
}
