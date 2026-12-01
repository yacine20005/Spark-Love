/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { createClient } from '@supabase/supabase-js';
import { createSessionRefresh } from './session-refresh';
import { createSessionVerifier } from './session-verifier';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

async function setup(expireDuringCheck = false, observeAuthEvents = false, userResponse?: () => Promise<Response>) {
  const entries = new Map<string, string>();
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
    removeItem: (key: string) => { entries.delete(key); },
  };
  let tokenRefreshes = 0;
  const user = { id: 'user', app_metadata: {}, user_metadata: {}, aud: 'authenticated', created_at: '2020-01-01' };
  const freshSession = { access_token: 'fresh-token', refresh_token: 'fresh-refresh', token_type: 'bearer', expires_in: 3600, user };
  const authFetch = (async (input: string | URL | Request) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.pathname.endsWith('/token')) {
      tokenRefreshes++;
      return Response.json(freshSession);
    }
    if (url.pathname.endsWith('/user')) {
      if (userResponse) return userResponse();
      if (expireDuringCheck) {
        const stored = JSON.parse(storage.getItem('session-refresh-test')!);
        stored.expires_at = Math.floor(Date.now() / 1000) - 60;
        storage.setItem('session-refresh-test', JSON.stringify(stored));
      }
      return Response.json({ message: 'JWT expired' }, { status: 401 });
    }
    throw new Error(`Unexpected auth request: ${url.pathname}`);
  }) as typeof fetch;
  const client = createClient('https://example.test', 'test-key', {
    auth: { storage, storageKey: 'session-refresh-test', autoRefreshToken: false, persistSession: true, detectSessionInUrl: false },
    global: { fetch: authFetch },
  });
  await client.auth.initialize();
  let signOuts = 0;
  let fetchFails = true;
  const profileError = new Error('profile unavailable');
  const errors: unknown[] = [];
  const values: string[] = [];
  const events: string[] = [];
  const refresh = createSessionRefresh({
    fetch: async () => {
      if (fetchFails) throw profileError;
      return 'fresh profile';
    },
    getSession: () => client.auth.getSession(),
    getUser: createSessionVerifier('https://example.test', 'test-key', authFetch),
    signOut: async () => { signOuts++; return { error: null }; },
    sleep: async () => {},
    onSuccess: (value) => values.push(value),
    onError: (error) => errors.push(error),
    onSignedOut: () => {},
  });
  if (observeAuthEvents) {
    await new Promise<void>((resolve) => {
      client.auth.onAuthStateChange((event, session) => {
        events.push(event);
        if (event === 'INITIAL_SESSION') resolve();
        if (event === 'TOKEN_REFRESHED') refresh.setUser(session?.user.id, session?.access_token);
      });
    });
  }
  storage.setItem('session-refresh-test', JSON.stringify({
    ...freshSession, access_token: 'expired-token', refresh_token: 'valid-refresh',
    expires_at: Math.floor(Date.now() / 1000) + (expireDuringCheck ? 3600 : -60),
  }));
  refresh.setUser('user', 'expired-token');
  return {
    client, storage, refresh, profileError, errors, values, events,
    allowFetch: () => { fetchFails = false; },
    tokenRefreshes: () => tokenRefreshes, signOuts: () => signOuts,
  };
}

test('a stale session-not-found response cannot remove a new user session', async () => {
  const response = deferred<Response>();
  const started = deferred<void>();
  const env = await setup(true, false, () => {
    started.resolve();
    return response.promise;
  });
  const old = env.refresh.run('user', 'expired-token');
  await started.promise;
  env.storage.setItem('session-refresh-test', JSON.stringify({
    access_token: 'other-token', refresh_token: 'other-refresh', expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: 'other' },
  }));
  env.refresh.setUser('other', 'other-token');
  response.resolve(Response.json({ error_code: 'session_not_found', message: 'Session not found' }, { status: 403 }));
  await old;
  expect(env.storage.getItem('session-refresh-test')).not.toBeNull();
  expect(env.signOuts()).toBe(0);
});

test('a current revoked session is still signed out', async () => {
  const env = await setup(true, false, async () =>
    Response.json({ error_code: 'session_not_found', message: 'Session not found' }, { status: 403 }));
  await env.refresh.run('user', 'expired-token');
  expect(env.signOuts()).toBe(1);
  expect(env.errors).toEqual([]);
});

test('a token-refresh event invalidates the old attempt and the new session can load', async () => {
  const env = await setup(false, true);
  await env.refresh.run('user', 'expired-token');
  expect(env.events).toContain('TOKEN_REFRESHED');
  expect(env.errors).toEqual([]);
  expect(env.signOuts()).toBe(0);
  env.allowFetch();
  await env.refresh.run('user', 'fresh-token');
  expect(env.values).toEqual(['fresh profile']);
});

for (const expireDuringCheck of [false, true]) {
  test(`refreshes a token that expired ${expireDuringCheck ? 'during' : 'before'} the auth check without signing out`, async () => {
    const { storage, refresh, profileError, errors, tokenRefreshes, signOuts } = await setup(expireDuringCheck);
    await refresh.run('user', 'expired-token');
    expect(signOuts()).toBe(0);
    expect(tokenRefreshes()).toBe(1);
    expect(errors).toEqual([profileError]);
    const saved = JSON.parse(storage.getItem('session-refresh-test')!);
    expect(saved.access_token).toBe('fresh-token');
  });
}
