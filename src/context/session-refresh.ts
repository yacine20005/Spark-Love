type RefreshDependencies<T> = {
  fetch: (userId: string) => Promise<T>;
  getSession: () => Promise<{
    data: { session: { access_token: string; user: { id: string } } | null };
    error: unknown | null;
  }>;
  getUser: (accessToken: string) => Promise<{ error: { status?: number } | null }>;
  signOut: () => Promise<{ error: unknown | null }>;
  sleep: () => Promise<void>;
  onSuccess: (value: T) => void;
  onError: (error: unknown) => void;
  onSignedOut: () => void;
};

export function createSessionRefresh<T>(deps: RefreshDependencies<T>) {
  let userId: string | undefined;
  let token: string | undefined;
  let generation = 0;
  let started = 0;
  let completed = 0;

  return {
    setUser(next: string | undefined, accessToken?: string) {
      if (next === userId && accessToken === token) return false;
      const changedUser = next !== userId;
      userId = next;
      token = accessToken;
      generation++;
      return changedUser;
    },
    async run(id: string | undefined, accessToken: string | undefined) {
      if (!id || !accessToken || id !== userId || accessToken !== token) return;
      const request = ++started;
      const session = generation;
      // Starting a newer poll must not starve a slow, still-useful result.
      const current = () => generation === session && request >= completed;
      let lastError: unknown;
      for (let attempt = 0; attempt < 3; attempt++) {
        if (!current()) return;
        try {
          const value = await deps.fetch(id);
          if (!current()) return;
          completed = request;
          deps.onSuccess(value);
          return;
        } catch (error) {
          if (!current()) return;
          lastError = error;
          if (attempt < 2) await deps.sleep();
        }
      }
      if (!current()) return;
      let signingOut = false;
      const hasSameSession = async () => {
        const { data, error } = await deps.getSession();
        return !error && data.session?.user.id === id && data.session.access_token === accessToken;
      };
      try {
        const sameSession = await hasSameSession();
        if (!current()) return;
        if (!sameSession) {
          completed = request;
          deps.onError(lastError);
          return;
        }
        const { error } = await deps.getUser(accessToken);
        if (!current()) return;
        if (error && (error.status === 401 || error.status === 403 || error.status === 404)) {
          // Recheck because the token may expire or rotate while getUser is in flight.
          const stillSameSession = request === started && await hasSameSession();
          if (!current()) return;
          completed = request;
          if (!stillSameSession || request < started) {
            deps.onError(lastError);
            return;
          }
          signingOut = true;
          const result = await deps.signOut();
          if (!current()) return;
          if (result.error) deps.onError(result.error);
          else deps.onSignedOut();
        } else {
          completed = request;
          deps.onError(lastError);
        }
      } catch (error) {
        if (!current()) return;
        completed = request;
        deps.onError(signingOut ? error : lastError);
      }
    },
  };
}
