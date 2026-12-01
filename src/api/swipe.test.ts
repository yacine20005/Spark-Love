/// <reference types="bun" />
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';
import { createClient } from '@supabase/supabase-js';
import type { SwipeItem } from '../lib/types';

type StoredSwipe = { item_id: string; user_id: string; swipe_items: SwipeItem };
let swipes: StoredSwipe[] = [];
let dates: SwipeItem[] = [];
let serverCap = 1000;
let failSwipes = false;
let swipeRequests = 0;
let failAfterSwipeRequests = Infinity;
let requestedSwipeFilters: URLSearchParams[] = [];
let trending: Record<number, number[]> = {};
const originalFetch = globalThis.fetch;
const originalKey = process.env.EXPO_PUBLIC_TMDB_API_KEY;

function item(id: string, kind: SwipeItem['kind'], externalId: string | null = null, sortOrder = 0): SwipeItem {
  return {
    id, kind, external_id: externalId, sort_order: sortOrder, title: id, description: '',
    tags: [], icon: 'icon', image_url: null, translations: {},
  };
}

function supabaseFetch(input: string | URL | Request): Promise<Response> {
  const url = new URL(String(input));
  if (url.pathname.endsWith('/swipes')) {
    swipeRequests++;
    requestedSwipeFilters.push(url.searchParams);
    if (failSwipes || swipeRequests > failAfterSwipeRequests) {
      return Promise.resolve(new Response(JSON.stringify({ message: 'history failed' }), { status: 500 }));
    }
  }
  const params = url.searchParams;
  const ids = (key: string) => {
    const filter = params.getAll(key).find((value) => value.startsWith('in.('));
    return filter?.startsWith('in.(') ? filter.slice(4, -1).split(',').map((v) => v.replace(/^"|"$/g, '')) : null;
  };
  let rows: (StoredSwipe | SwipeItem)[];
  if (url.pathname.endsWith('/swipes')) {
    const itemIds = ids('item_id');
    const externalIds = ids('swipe_items.external_id');
    rows = swipes.filter((row) =>
      row.user_id === 'me' &&
      (!itemIds || itemIds.includes(row.item_id)) &&
      (!externalIds || externalIds.includes(row.swipe_items.external_id ?? '')) &&
      (!params.get('swipe_items.kind') || params.get('swipe_items.kind') === `eq.${row.swipe_items.kind}`),
    );
    const cursor = params.getAll('item_id').find((value) => value.startsWith('gt.'));
    if (cursor?.startsWith('gt.')) rows = rows.filter((row) => (row as StoredSwipe).item_id > cursor.slice(3));
    if (params.get('order')?.startsWith('item_id')) {
      rows.sort((a, b) => (a as StoredSwipe).item_id.localeCompare((b as StoredSwipe).item_id));
    }
  } else {
    rows = dates.filter((row) => row.kind === 'date');
    const cursor = params.get('id');
    if (cursor?.startsWith('gt.')) rows = rows.filter((row) => (row as SwipeItem).id > cursor.slice(3));
    if (params.get('order')?.startsWith('id')) rows.sort((a, b) => (a as SwipeItem).id.localeCompare((b as SwipeItem).id));
    else rows.sort((a, b) => (a as SwipeItem).sort_order - (b as SwipeItem).sort_order);
  }
  const limit = Number(params.get('limit') ?? serverCap);
  return Promise.resolve(new Response(JSON.stringify(rows.slice(0, Math.min(limit, serverCap))), {
    status: 200, headers: { 'Content-Type': 'application/json' },
  }));
}

const client = createClient('https://example.test', 'test-key', {
  global: { fetch: supabaseFetch as typeof fetch },
  auth: { persistSession: false, autoRefreshToken: false },
});
mock.module('../lib/supabase', () => ({ supabase: client }));
mock.module('../i18n', () => ({ language: () => 'en' }));
const { fetchDeckPage } = await import('./swipe');

beforeEach(() => {
  swipes = [];
  dates = [];
  serverCap = 1000;
  failSwipes = false;
  swipeRequests = 0;
  failAfterSwipeRequests = Infinity;
  requestedSwipeFilters = [];
  trending = {};
  process.env.EXPO_PUBLIC_TMDB_API_KEY = 'test-key';
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = new URL(String(input));
    const page = Number(url.searchParams.get('page') ?? 1);
    const body = url.pathname.includes('/genre/')
      ? { genres: [] }
      : { page, total_pages: 2, results: (trending[page] ?? []).map((id) => ({ id, title: `Movie ${id}`, name: `TV ${id}` })) };
    return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.EXPO_PUBLIC_TMDB_API_KEY;
  else process.env.EXPO_PUBLIC_TMDB_API_KEY = originalKey;
});

describe('fetchDeckPage history filtering', () => {
  for (const kind of ['movie', 'tv'] as const) {
    test(`${kind} excludes choices beyond 1000 and still advances past fully seen pages`, async () => {
      swipes = Array.from({ length: 1001 }, (_, index) => {
        const externalId = `tmdb:${kind}:${index + 1}`;
        const card = item(String(index).padStart(4, '0'), kind, externalId);
        return { item_id: card.id, user_id: 'me', swipe_items: card };
      });
      trending = { 1: [1001], 2: [1001, 2001] };
      const page = await fetchDeckPage(kind);
      expect(page.items.map((card) => card.external_id)).toEqual([`tmdb:${kind}:2001`]);
      expect(page.nextPage).toBeNull();
      expect(requestedSwipeFilters.every((query) => query.has('swipe_items.external_id'))).toBe(true);
    });
  }

  test('date history excludes a seen date after 1000 unrelated swipes', async () => {
    swipes = Array.from({ length: 1000 }, (_, index) => {
      const card = item(`movie-${index}`, 'movie', `tmdb:movie:${index + 1}`);
      return { item_id: card.id, user_id: 'me', swipe_items: card };
    });
    dates = [item('date-seen', 'date'), item('date-fresh', 'date')];
    swipes.push({ item_id: dates[0].id, user_id: 'me', swipe_items: dates[0] });
    expect((await fetchDeckPage('date')).items.map((card) => card.id)).toEqual(['date-fresh']);
  });

  test('date choices beyond 1000 stay hidden, partner choices remain visible, and the full catalog is ordered', async () => {
    swipes = Array.from({ length: 1000 }, (_, index) => {
      const card = item(`movie-${index}`, 'movie', `tmdb:movie:${index + 1}`);
      return { item_id: card.id, user_id: 'me', swipe_items: card };
    });
    dates = Array.from({ length: 1002 }, (_, index) => item(`date-${String(index).padStart(4, '0')}`, 'date', null, 1002 - index));
    swipes.push({ item_id: dates[1000].id, user_id: 'me', swipe_items: dates[1000] });
    swipes.push({ item_id: dates[1001].id, user_id: 'partner', swipe_items: dates[1001] });
    const page = await fetchDeckPage('date');
    expect(page.items).toHaveLength(1001);
    expect(page.items[0].id).toBe(dates[1001].id);
    expect(page.items.some((card) => card.id === dates[1000].id)).toBe(false);
    expect(page.nextPage).toBeNull();
    expect(requestedSwipeFilters.every((query) => (query.get('item_id')?.split(',').length ?? 0) <= 100)).toBe(true);
  });

  test('continues through capped short pages for both date cards and seen choices', async () => {
    serverCap = 2;
    dates = Array.from({ length: 5 }, (_, index) => item(`date-${index}`, 'date', null, index));
    swipes = dates.slice(0, 4).map((card) => ({ item_id: card.id, user_id: 'me', swipe_items: card }));
    expect((await fetchDeckPage('date')).items.map((card) => card.id)).toEqual(['date-4']);
  });

  test('external filtering follows capped pages without hiding partner-only choices', async () => {
    serverCap = 1;
    const first = item('001', 'movie', 'tmdb:movie:1');
    const second = item('002', 'movie', 'tmdb:movie:2');
    const partner = item('003', 'movie', 'tmdb:movie:3');
    swipes = [
      { item_id: first.id, user_id: 'me', swipe_items: first },
      { item_id: second.id, user_id: 'me', swipe_items: second },
      { item_id: partner.id, user_id: 'partner', swipe_items: partner },
    ];
    trending = { 1: [1, 2, 3] };
    expect((await fetchDeckPage('movie')).items.map((card) => card.external_id)).toEqual(['tmdb:movie:3']);
  });

  test('propagates history errors rather than displaying potentially seen cards', async () => {
    failSwipes = true;
    trending = { 1: [1] };
    await expect(fetchDeckPage('movie')).rejects.toMatchObject({ message: 'history failed' });
  });

  test('propagates errors after a partial history page', async () => {
    serverCap = 1;
    const card = item('001', 'movie', 'tmdb:movie:1');
    swipes = [{ item_id: card.id, user_id: 'me', swipe_items: card }];
    trending = { 1: [1, 2] };
    failAfterSwipeRequests = 1;
    await expect(fetchDeckPage('movie')).rejects.toMatchObject({ message: 'history failed' });
  });
});
