import { language } from '../i18n';
import { supabase } from '../lib/supabase';
import { fetchTrending } from '../lib/tmdb';
import type { DeckPage, SwipeItem, SwipeKind } from '../lib/types';
import { unwrap } from './unwrap';

const MAX_AUTO_ADVANCE_PAGES = 5;
const QUERY_BATCH_SIZE = 100;
const DATE_PAGE_SIZE = 500;

async function fetchSeenIds(items: SwipeItem[], kind: SwipeKind): Promise<Set<string>> {
  const seen = new Set<string>();
  const keys = [...new Set(items.map((item) => kind === 'date' ? item.id : item.external_id ?? item.id))];
  for (let start = 0; start < keys.length; start += QUERY_BATCH_SIZE) {
    const batch = keys.slice(start, start + QUERY_BATCH_SIZE);
    let cursor: string | null = null;
    while (true) {
      let query = supabase.from('swipes')
        .select('item_id,swipe_items!inner(external_id)')
        .order('item_id')
        .limit(QUERY_BATCH_SIZE);
      query = kind === 'date'
        ? query.in('item_id', batch)
        : query.eq('swipe_items.kind', kind).in('swipe_items.external_id', batch);
      if (cursor) query = query.gt('item_id', cursor);
      const rows = unwrap(await query);
      if (rows.length === 0) break;
      for (const row of rows) {
        if (kind === 'date') {
          seen.add(row.item_id);
        } else {
          const linked = row.swipe_items;
          if (Array.isArray(linked)) {
            for (const entry of linked) {
              if (entry?.external_id) seen.add(entry.external_id);
            }
          } else if (linked?.external_id) {
            seen.add(linked.external_id);
          }
        }
      }
      cursor = rows[rows.length - 1].item_id;
    }
  }
  return seen;
}

async function fetchDateItems(): Promise<SwipeItem[]> {
  const items: SwipeItem[] = [];
  let cursor: string | null = null;
  while (true) {
    let query = supabase.from('swipe_items').select('*').eq('kind', 'date').order('id').limit(DATE_PAGE_SIZE);
    if (cursor) query = query.gt('id', cursor);
    const rows = unwrap(await query);
    if (rows.length === 0) break;
    items.push(...rows);
    cursor = rows[rows.length - 1].id;
  }
  return items.sort((a, b) => a.sort_order - b.sort_order);
}

/** Items of a kind that I haven't swiped yet, with optional pagination for TMDB feeds. */
export async function fetchDeckPage(kind: SwipeKind, page = 1): Promise<DeckPage> {
  if (kind === 'date') {
    const items = await fetchDateItems();
    const seen = await fetchSeenIds(items, kind);
    return { items: items.filter((i) => !seen.has(i.id)), nextPage: null };
  }

  let currentPage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  let totalPages = currentPage;
  const items: SwipeItem[] = [];
  const batchSeen = new Set<string>();

  for (let attempt = 0; attempt < MAX_AUTO_ADVANCE_PAGES; attempt++) {
    const result = await fetchTrending(kind, currentPage, { language: language() === 'fr' ? 'fr-FR' : 'en-US' });
    totalPages = result.totalPages;
    const seen = await fetchSeenIds(result.items, kind);

    for (const item of result.items) {
      const key = item.external_id ?? item.id;
      if (seen.has(key) || batchSeen.has(key)) continue;
      batchSeen.add(key);
      items.push(item);
    }

    if (items.length > 0 || currentPage >= totalPages) {
      break;
    }

    if (attempt < MAX_AUTO_ADVANCE_PAGES - 1) {
      currentPage += 1;
    }
  }

  return {
    items,
    nextPage: currentPage < totalPages ? currentPage + 1 : null,
  };
}

/** Items of a kind that I haven't swiped yet, in deck order. */
export async function fetchDeck(kind: SwipeKind): Promise<SwipeItem[]> {
  return fetchDeckPage(kind, 1).then((p) => p.items);
}

export async function swipe(item: SwipeItem, liked: boolean): Promise<boolean> {
  if (item.external_id) {
    return unwrap(
      await supabase.rpc('swipe_external', {
        p_external_id: item.external_id,
        p_kind: item.kind,
        p_title: item.title,
        p_description: item.description,
        p_tags: item.tags,
        p_icon: item.icon,
        p_image_url: item.image_url,
        p_liked: liked,
      }),
    );
  }
  return unwrap(await supabase.rpc('swipe', { p_item_id: item.id, p_liked: liked }));
}

export const fetchMatches = async (): Promise<SwipeItem[]> =>
  unwrap(await supabase.rpc('swipe_matches'));

export async function resetDeck(kind: SwipeKind): Promise<void> {
  const { error } = await supabase.rpc('reset_swipes', { p_kind: kind });
  if (error) throw error;
}
