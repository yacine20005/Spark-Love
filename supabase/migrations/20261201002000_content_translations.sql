-- Per-language overrides for curated content, e.g.
--   quiz_categories: {"fr": {"name": "...", "description": "..."}}
--   questions:       {"fr": {"text": "...", "options": ["..."], "scale_labels": {"min": "...", "max": "..."}}}
--   swipe_items:     {"fr": {"title": "...", "description": "...", "tags": ["..."]}}
-- The English columns stay canonical: answers store the English option, and
-- `options` translations are matched by position.

alter table public.quiz_categories
  add column if not exists translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object');

alter table public.questions
  add column if not exists translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object');

alter table public.swipe_items
  add column if not exists translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object');

-- `setof public.swipe_items` now has one more column.
create or replace function public.swipe_matches()
returns setof public.swipe_items
language sql stable security definer set search_path = ''
as $$
  select i.id, i.kind, coalesce(snapshot.title, i.title),
    coalesce(snapshot.description, i.description), coalesce(snapshot.tags, i.tags),
    coalesce(snapshot.icon, i.icon), case when snapshot.item_id is null then i.image_url else snapshot.image_url end,
    i.sort_order, i.external_id, i.translations
  from public.swipe_items i
  join (
    select s.item_id, max(s.created_at) as matched_at
    from public.swipes s
    where s.couple_id = private.my_couple_id() and s.liked
    group by s.item_id having count(*) = 2
  ) m on m.item_id = i.id
  left join private.couple_swipe_items snapshot
    on snapshot.couple_id = private.my_couple_id() and snapshot.item_id = i.id
  order by m.matched_at desc, i.sort_order, i.title
$$;
