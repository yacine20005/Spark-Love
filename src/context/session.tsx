import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { fetchHousehold, type Household } from '../api/couple';
import { errorMessage } from '../lib/feedback';
import { supabase } from '../lib/supabase';
import { createSessionRefresh } from './session-refresh';
import { createSessionVerifier } from './session-verifier';

type SessionState = {
  session: Session | null;
  household: Household | null;
  /** True until the first auth + profile load has finished. */
  booting: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const SessionContext = createContext<SessionState | null>(null);
const verifySessionUser = createSessionVerifier(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userId = session?.user.id;
  const accessToken = session?.access_token;
  const refreshRef = useRef<ReturnType<typeof createSessionRefresh<Household>> | null>(null);
  if (!refreshRef.current) {
    refreshRef.current = createSessionRefresh({
      fetch: fetchHousehold,
      getSession: () => supabase.auth.getSession(),
      getUser: verifySessionUser,
      signOut: () => supabase.auth.signOut({ scope: 'local' }),
      sleep: () => new Promise((resolve) => setTimeout(resolve, 800)),
      onSuccess: (next) => {
        setHousehold(next);
        setError(null);
        setBooting(false);
      },
      onError: (cause) => {
        setError(errorMessage(cause));
        setBooting(false);
      },
      onSignedOut: () => setBooting(false),
    });
  }
  const refreshController = refreshRef.current;

  useEffect(() => {
    let mounted = true;
    let authEventReceived = false;

    const applySession = (next: Session | null) => {
      if (!mounted) return;
      const changed = refreshController.setUser(next?.user.id, next?.access_token);
      setSession(next);
      if (changed || !next) setError(null);
      setHousehold((prev) => {
        if (!next) return null;
        return prev && prev.me.id !== next.user.id ? null : prev;
      });
      if (!next) setBooting(false);
    };

    supabase.auth
      .getSession()
      .then(({ data }) => { if (!authEventReceived) applySession(data.session); })
      .catch(() => { if (!authEventReceived) applySession(null); });

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      authEventReceived = true;
      applySession(next);
    });
    return () => {
      mounted = false;
      refreshController.setUser(undefined);
      data.subscription.unsubscribe();
    };
  }, [refreshController]);

  const refresh = useCallback(() => refreshController.run(userId, accessToken), [refreshController, userId, accessToken]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const onOnline = () => void refresh();
      window.addEventListener('online', onOnline);
      return () => {
        sub.remove();
        window.removeEventListener('online', onOnline);
      };
    }
    return () => sub.remove();
  }, [refresh]);

  // shortcut: poll while an invite is pending so the inviter sees the partner join;
  // Supabase Realtime on `profiles` would remove the 5s delay.
  const pending = !!household?.couple && !household.partner;
  useEffect(() => {
    if (!pending) return;
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [pending, refresh]);

  return <SessionContext.Provider value={{ session, household, booting, error, refresh }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

/** For screens that only render once the user is signed in with a profile. */
export function useHousehold() {
  const { household, refresh } = useSession();
  if (!household) throw new Error('useHousehold used before the profile loaded');
  return { ...household, refresh, linked: !!household.partner };
}
