/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { createSessionRefresh } from './session-refresh';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function setup() {
  const requests: ReturnType<typeof deferred<string>>[] = [];
  const checks: ReturnType<typeof deferred<{ error: { status?: number } | null }>>[] = [];
  const checkReady = deferred<void>();
  const delays: ReturnType<typeof deferred<void>>[] = [];
  const values: string[] = [];
  const errors: unknown[] = [];
  const checkedTokens: string[] = [];
  let signOuts = 0;
  const refresh = createSessionRefresh({
    fetch: () => {
      const request = deferred<string>();
      requests.push(request);
      return request.promise;
    },
    getSession: async () => ({ data: { session: { user: { id: 'user' }, access_token: 'token' } }, error: null }),
    getUser: (token: string) => {
      checkedTokens.push(token);
      const check = deferred<{ error: { status?: number } | null }>();
      checks.push(check);
      checkReady.resolve();
      return check.promise;
    },
    signOut: async () => { signOuts++; return { error: null }; },
    sleep: () => {
      const delay = deferred<void>();
      delays.push(delay);
      return delay.promise;
    },
    onSuccess: (value: string) => values.push(value),
    onError: (error: unknown) => errors.push(error),
    onSignedOut: () => {},
  });
  refresh.setUser('user', 'token');
  return { refresh, requests, checks, checkReady: checkReady.promise, delays, values, errors, checkedTokens, signOuts: () => signOuts };
}

async function failThreeAttempts(env: ReturnType<typeof setup>, failure: Error) {
  for (let attempt = 0; attempt < 3; attempt++) {
    env.requests[attempt].reject(failure);
    await Promise.resolve();
    if (attempt < 2) {
      env.delays[attempt].resolve();
      await Promise.resolve();
    }
  }
  await env.checkReady;
}

describe('session refresh ordering', () => {
  test('a post-unlink refresh cannot be overwritten by an older result', async () => {
    const env = setup();
    const old = env.refresh.run('user', 'token');
    const latest = env.refresh.run('user', 'token');
    env.requests[1].resolve('unlinked');
    await latest;
    env.requests[0].resolve('linked');
    await old;
    expect(env.values).toEqual(['unlinked']);
  });

  test('slow overlapping polls can still publish before newer requests finish', async () => {
    const env = setup();
    const first = env.refresh.run('user', 'token');
    const second = env.refresh.run('user', 'token');
    env.requests[0].resolve('pending invite');
    await first;
    expect(env.values).toEqual(['pending invite']);
    const third = env.refresh.run('user', 'token');
    env.requests[1].resolve('partner joined');
    await second;
    env.requests[2].resolve('partner joined');
    await third;
    expect(env.values).toEqual(['pending invite', 'partner joined', 'partner joined']);
  });

  test('an older failing refresh cannot sign out or display an error after newer data', async () => {
    const env = setup();
    const old = env.refresh.run('user', 'token');
    await failThreeAttempts(env, new Error('offline'));
    const latest = env.refresh.run('user', 'token');
    env.requests[3].resolve('fresh');
    await latest;
    env.checks[0].resolve({ error: { status: 401 } });
    await old;
    expect(env.values).toEqual(['fresh']);
    expect(env.errors).toEqual([]);
    expect(env.signOuts()).toBe(0);
  });

  test('an old auth failure does not sign out while a newer refresh is still pending', async () => {
    const env = setup();
    const failure = new Error('offline');
    const old = env.refresh.run('user', 'token');
    await failThreeAttempts(env, failure);
    const latest = env.refresh.run('user', 'token');
    env.checks[0].resolve({ error: { status: 401 } });
    await old;
    expect(env.errors).toEqual([failure]);
    expect(env.signOuts()).toBe(0);
    env.requests[3].resolve('fresh');
    await latest;
    expect(env.values).toEqual(['fresh']);
  });

  test('an older retry stops once a newer refresh has completed', async () => {
    const env = setup();
    const old = env.refresh.run('user', 'token');
    env.requests[0].reject(new Error('offline'));
    await Promise.resolve();
    const latest = env.refresh.run('user', 'token');
    env.requests[1].resolve('fresh');
    await latest;
    env.delays[0].resolve();
    await old;
    expect(env.requests).toHaveLength(2);
    expect(env.errors).toEqual([]);
  });

  test('sign-out and a different or reauthenticated user invalidate in-flight results', async () => {
    const env = setup();
    const old = env.refresh.run('user', 'token');
    env.refresh.setUser(undefined);
    env.refresh.setUser('other', 'other-token');
    const other = env.refresh.run('other', 'other-token');
    env.refresh.setUser('user', 'token');
    const current = env.refresh.run('user', 'token');
    env.requests[0].resolve('old session');
    env.requests[1].resolve('other user');
    env.requests[2].resolve('new session');
    await Promise.all([old, other, current]);
    expect(env.values).toEqual(['new session']);
  });

  test('token rotation invalidates an old session check without signing out', async () => {
    const env = setup();
    const old = env.refresh.run('user', 'token');
    await failThreeAttempts(env, new Error('offline'));
    expect(env.checkedTokens).toEqual(['token']);
    env.refresh.setUser('user', 'new-token');
    const current = env.refresh.run('user', 'new-token');
    env.checks[0].resolve({ error: { status: 401 } });
    env.requests[3].resolve('new session');
    await Promise.all([old, current]);
    expect(env.values).toEqual(['new session']);
    expect(env.errors).toEqual([]);
    expect(env.signOuts()).toBe(0);
  });

  test('a rejected session check after sign-out cannot restore an error', async () => {
    const env = setup();
    const old = env.refresh.run('user', 'token');
    await failThreeAttempts(env, new Error('offline'));
    env.refresh.setUser(undefined);
    env.checks[0].reject(new Error('auth unavailable'));
    await old;
    expect(env.errors).toEqual([]);
    expect(env.signOuts()).toBe(0);
  });

  test('a user change while rechecking an invalid token cannot sign out the new user', async () => {
    const recheck = deferred<{ data: { session: { user: { id: string }; access_token: string } }; error: null }>();
    const recheckStarted = deferred<void>();
    const session = { data: { session: { user: { id: 'user' }, access_token: 'token' } }, error: null };
    const errors: unknown[] = [];
    let checks = 0;
    let signOuts = 0;
    const refresh = createSessionRefresh({
      fetch: async () => { throw new Error('profile failed'); },
      getSession: () => {
        if (++checks === 1) return Promise.resolve(session);
        recheckStarted.resolve();
        return recheck.promise;
      },
      getUser: async () => ({ error: { status: 401 } }),
      signOut: async () => { signOuts++; return { error: null }; },
      sleep: async () => {},
      onSuccess: () => {},
      onError: (error) => errors.push(error),
      onSignedOut: () => {},
    });
    refresh.setUser('user', 'token');
    const old = refresh.run('user', 'token');
    await recheckStarted.promise;
    refresh.setUser('other', 'other-token');
    recheck.resolve(session);
    await old;
    expect(signOuts).toBe(0);
    expect(errors).toEqual([]);
  });

  test('a newer successful refresh supersedes a pending session recheck', async () => {
    const recheck = deferred<{ data: { session: { user: { id: string }; access_token: string } }; error: null }>();
    const recheckStarted = deferred<void>();
    const session = { data: { session: { user: { id: 'user' }, access_token: 'token' } }, error: null };
    const values: string[] = [];
    const errors: unknown[] = [];
    let fetches = 0;
    let checks = 0;
    let signOuts = 0;
    const refresh = createSessionRefresh({
      fetch: async () => {
        if (++fetches <= 3) throw new Error('profile failed');
        return 'fresh';
      },
      getSession: () => {
        if (++checks === 1) return Promise.resolve(session);
        recheckStarted.resolve();
        return recheck.promise;
      },
      getUser: async () => ({ error: { status: 401 } }),
      signOut: async () => { signOuts++; return { error: null }; },
      sleep: async () => {},
      onSuccess: (value) => values.push(value),
      onError: (error) => errors.push(error),
      onSignedOut: () => {},
    });
    refresh.setUser('user', 'token');
    const old = refresh.run('user', 'token');
    await recheckStarted.promise;
    await refresh.run('user', 'token');
    recheck.resolve(session);
    await old;
    expect(values).toEqual(['fresh']);
    expect(errors).toEqual([]);
    expect(signOuts).toBe(0);
  });

  test('a session refresh error leaves the profile error visible without signing out', async () => {
    const failure = new Error('profile failed');
    const errors: unknown[] = [];
    let userChecks = 0;
    let signOuts = 0;
    const refresh = createSessionRefresh({
      fetch: async () => { throw failure; },
      getSession: async () => ({ data: { session: null }, error: new Error('offline') }),
      getUser: async () => { userChecks++; return { error: null }; },
      signOut: async () => { signOuts++; return { error: null }; },
      sleep: async () => {},
      onSuccess: () => {},
      onError: (error) => errors.push(error),
      onSignedOut: () => {},
    });
    refresh.setUser('user', 'token');
    await refresh.run('user', 'token');
    expect(errors).toEqual([failure]);
    expect(userChecks).toBe(0);
    expect(signOuts).toBe(0);
  });

  test('a newer failure cannot be overwritten by older data', async () => {
    const env = setup();
    const failure = new Error('offline');
    const old = env.refresh.run('user', 'token');
    const latest = env.refresh.run('user', 'token');
    for (let attempt = 0; attempt < 3; attempt++) {
      env.requests[attempt + 1].reject(failure);
      await Promise.resolve();
      if (attempt < 2) {
        env.delays[attempt].resolve();
        await Promise.resolve();
      }
    }
    await env.checkReady;
    env.checks[0].reject(new Error('auth unavailable'));
    await latest;
    env.requests[0].resolve('old');
    await old;
    expect(env.errors).toEqual([failure]);
    expect(env.values).toEqual([]);
  });

  test('current failures remain visible and invalid sessions sign out', async () => {
    const env = setup();
    const failure = new Error('offline');
    const first = env.refresh.run('user', 'token');
    await failThreeAttempts(env, failure);
    env.checks[0].resolve({ error: null });
    await first;
    expect(env.errors).toEqual([failure]);

    const secondEnv = setup();
    const second = secondEnv.refresh.run('user', 'token');
    await failThreeAttempts(secondEnv, failure);
    secondEnv.checks[0].resolve({ error: { status: 401 } });
    await second;
    expect(secondEnv.signOuts()).toBe(1);
  });

  for (const throws of [false, true]) {
    test(`a ${throws ? 'thrown' : 'returned'} local sign-out failure remains visible`, async () => {
      const signOutError = new Error('sign-out failed');
      const errors: unknown[] = [];
      const refresh = createSessionRefresh({
        fetch: async () => { throw new Error('profile failed'); },
        getSession: async () => ({ data: { session: { user: { id: 'user' }, access_token: 'token' } }, error: null }),
        getUser: async () => ({ error: { status: 401 } }),
        signOut: async () => {
          if (throws) throw signOutError;
          return { error: signOutError };
        },
        sleep: async () => {},
        onSuccess: () => {},
        onError: (error) => errors.push(error),
        onSignedOut: () => {},
      });
      refresh.setUser('user', 'token');
      await refresh.run('user', 'token');
      expect(errors).toEqual([signOutError]);
    });
  }
});
