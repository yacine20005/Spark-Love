-- Spark answers are visible only after the reader has answered the same
-- question on the same Paris calendar day.
create function private.can_read_spark(p_title text, p_created_at timestamptz)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.journal_entries e
    where e.couple_id = private.my_couple_id()
      and e.user_id = auth.uid()
      and e.kind = 'spark'
      and e.title is not distinct from p_title
      and (e.created_at at time zone 'Europe/Paris')::date =
          (p_created_at at time zone 'Europe/Paris')::date
  )
$$;

grant execute on function private.can_read_spark(text, timestamptz) to authenticated;

drop policy "couple reads journal" on public.journal_entries;
create policy "couple reads journal" on public.journal_entries
  for select to authenticated
  using (
    couple_id = (select private.my_couple_id())
    and (
      kind <> 'spark'
      or user_id = (select auth.uid())
      or private.can_read_spark(title, created_at)
    )
  );

-- Each couple owns its own metadata snapshot. A different couple can no longer
-- overwrite what an existing match displays.
create table private.couple_swipe_items (
  couple_id uuid not null references public.couples(id) on delete cascade,
  item_id uuid not null references public.swipe_items(id) on delete cascade,
  title text not null,
  description text not null,
  tags text[] not null,
  icon text not null,
  image_url text,
  primary key (couple_id, item_id)
);

insert into private.couple_swipe_items (couple_id, item_id, title, description, tags, icon, image_url)
select distinct s.couple_id, i.id, i.title, i.description, i.tags, i.icon, i.image_url
from public.swipes s
join public.swipe_items i on i.id = s.item_id
where i.external_id is not null;

create or replace function public.swipe_external(
  p_external_id text,
  p_kind public.swipe_kind,
  p_title text,
  p_description text,
  p_tags text[],
  p_icon text,
  p_image_url text,
  p_liked boolean
)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_couple uuid := private.my_couple_id();
  v_item_id uuid;
  v_title text := trim(coalesce(p_title, ''));
  v_description text := trim(coalesce(p_description, ''));
  v_icon text := trim(coalesce(p_icon, ''));
  v_tags text[] := coalesce(p_tags, '{}'::text[]);
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if v_couple is null then raise exception 'not_linked'; end if;
  if p_kind is null or p_kind::text not in ('movie', 'tv') then raise exception 'invalid_kind'; end if;
  if p_external_id is null or p_external_id !~ ('^tmdb:' || p_kind::text || ':[0-9]+$') then
    raise exception 'invalid_external_id';
  end if;
  if char_length(v_title) = 0 or char_length(v_title) > 300 then raise exception 'invalid_title'; end if;
  if char_length(v_description) > 2000 then raise exception 'invalid_description'; end if;
  if char_length(v_icon) = 0 or char_length(v_icon) > 64 then raise exception 'invalid_icon'; end if;
  if coalesce(array_length(v_tags, 1), 0) > 10 then raise exception 'invalid_tags'; end if;
  if p_image_url is not null and (
    char_length(p_image_url) > 500 or p_image_url !~ '^https://image\.tmdb\.org/t/p/'
  ) then raise exception 'invalid_image_url'; end if;
  if p_liked is null then raise exception 'invalid_liked'; end if;

  insert into public.swipe_items (kind, external_id, title, description, tags, icon, image_url, sort_order)
  values (p_kind, p_external_id, v_title, v_description, v_tags, v_icon, p_image_url, 0)
  on conflict (external_id) where external_id is not null
    do update set external_id = excluded.external_id
  returning id into v_item_id;

  insert into private.couple_swipe_items (couple_id, item_id, title, description, tags, icon, image_url)
  values (v_couple, v_item_id, v_title, v_description, v_tags, v_icon, p_image_url)
  on conflict (couple_id, item_id) do update set
    title = excluded.title, description = excluded.description,
    tags = excluded.tags, icon = excluded.icon, image_url = excluded.image_url;

  insert into public.swipes (couple_id, user_id, item_id, liked)
  values (v_couple, auth.uid(), v_item_id, p_liked)
  on conflict (couple_id, user_id, item_id) do update
    set liked = excluded.liked, created_at = now();

  return p_liked and exists (
    select 1 from public.swipes
    where couple_id = v_couple and item_id = v_item_id
      and user_id <> auth.uid() and liked
  );
end $$;

create or replace function public.swipe_matches()
returns setof public.swipe_items
language sql stable security definer set search_path = ''
as $$
  select i.id, i.kind, coalesce(snapshot.title, i.title),
    coalesce(snapshot.description, i.description), coalesce(snapshot.tags, i.tags),
    coalesce(snapshot.icon, i.icon), case when snapshot.item_id is null then i.image_url else snapshot.image_url end,
    i.sort_order, i.external_id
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

-- Lock the caller's profile before reading membership, so simultaneous
-- requests from their devices cannot each create or join a different couple.
create or replace function public.create_invite()
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  current_couple uuid;
  code text;
begin
  if me is null then raise exception 'not_authenticated'; end if;
  select couple_id into current_couple from public.profiles where id = me for update;
  if current_couple is not null then
    perform 1 from public.couples where id = current_couple for update;
    if (select count(*) from public.profiles where couple_id = current_couple) > 1 then
      raise exception 'already_linked';
    end if;
    select invite_code into code from public.couples where id = current_couple;
    return code;
  end if;
  loop
    code := (
      select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
      from generate_series(1, 6)
    );
    begin
      insert into public.couples (invite_code) values (code) returning id into current_couple;
      exit;
    exception when unique_violation then
      null;
    end;
  end loop;
  update public.profiles set couple_id = current_couple where id = me;
  return code;
end $$;

create or replace function public.join_couple(code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  target uuid;
  current_couple uuid;
begin
  if me is null then raise exception 'not_authenticated'; end if;
  select couple_id into current_couple from public.profiles where id = me for update;
  select id into target from public.couples where invite_code = upper(trim(code)) for update;
  if target is null then raise exception 'invalid_code'; end if;
  if target = current_couple then raise exception 'own_code'; end if;
  if (select count(*) from public.profiles where couple_id = target) <> 1 then raise exception 'invalid_code'; end if;
  if current_couple is not null then
    perform 1 from public.couples where id = current_couple for update;
    if (select count(*) from public.profiles where couple_id = current_couple) > 1 then raise exception 'already_linked'; end if;
    delete from public.couples where id = current_couple;
  end if;
  update public.profiles set couple_id = target where id = me;
  update public.couples set invite_code = null, together_since = coalesce(together_since, current_date)
    where id = target;
  return target;
end $$;
