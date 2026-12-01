-- Storage objects must be deleted through the Storage API, not directly in SQL.
create table private.journal_photo_cleanup (
  path text primary key,
  not_before timestamptz not null,
  claimed_until timestamptz
);

create function private.queue_uploaded_journal_photo()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.bucket_id = 'journal' then
    insert into private.journal_photo_cleanup (path, not_before)
    values (new.name, now() + interval '24 hours')
    on conflict (path) do update set not_before = excluded.not_before;
  end if;
  return new;
end $$;

create trigger queue_uploaded_journal_photo after insert on storage.objects
  for each row execute function private.queue_uploaded_journal_photo();

create function private.queue_deleted_journal_photo()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if old.image_path is not null then
    insert into private.journal_photo_cleanup (path, not_before)
    values (old.image_path, now())
    on conflict (path) do update set not_before = least(private.journal_photo_cleanup.not_before, excluded.not_before);
  end if;
  return old;
end $$;

create trigger queue_deleted_journal_photo after delete on public.journal_entries
  for each row execute function private.queue_deleted_journal_photo();

create function private.queue_couple_photos()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into private.journal_photo_cleanup (path, not_before)
  select name, now() from storage.objects
  where bucket_id = 'journal' and split_part(name, '/', 1) = old.id::text
  on conflict (path) do update set not_before = least(private.journal_photo_cleanup.not_before, excluded.not_before);
  return old;
end $$;

create trigger queue_couple_photos before delete on public.couples
  for each row execute function private.queue_couple_photos();

-- Only attach a currently uploaded photo which has not already been queued
-- for immediate deletion.
create function private.validate_journal_photo()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.image_path is not null and (
    split_part(new.image_path, '/', 1) <> new.couple_id::text
    or not exists (
      select 1 from storage.objects
      where bucket_id = 'journal' and name = new.image_path and owner_id = auth.uid()::text
    )
    or exists (
      select 1 from private.journal_photo_cleanup
      where path = new.image_path and not_before <= now()
    )
  ) then
    raise exception 'invalid_journal_photo';
  end if;
  return new;
end $$;

create trigger validate_journal_photo before insert on public.journal_entries
  for each row execute function private.validate_journal_photo();

-- Recover abandoned uploads from before this migration as well.
insert into private.journal_photo_cleanup (path, not_before)
select o.name, now() + interval '24 hours'
from storage.objects o
where o.bucket_id = 'journal'
  and not exists (select 1 from public.journal_entries e where e.image_path = o.name)
on conflict (path) do nothing;

create function public.journal_cleanup_candidates()
returns table (path text)
language plpgsql security definer set search_path = ''
as $$
begin
  delete from private.journal_photo_cleanup q
  where q.not_before <= now()
    and exists (select 1 from public.journal_entries e where e.image_path = q.path);
  return query
    with due as (
      select q.path from private.journal_photo_cleanup q
      where q.not_before <= now()
        and (q.claimed_until is null or q.claimed_until <= now())
      order by q.not_before, q.path
      limit 100
      for update skip locked
    )
    update private.journal_photo_cleanup q
    set claimed_until = now() + interval '10 minutes'
    from due
    where q.path = due.path
    returning q.path;
end $$;

create function public.journal_cleanup_completed(p_path text)
returns void
language sql security definer set search_path = ''
as $$ delete from private.journal_photo_cleanup where path = p_path $$;

create function public.journal_cleanup_release(p_path text)
returns void
language sql security definer set search_path = ''
as $$ update private.journal_photo_cleanup set claimed_until = null where path = p_path $$;

revoke all on function public.journal_cleanup_candidates() from public, anon, authenticated;
revoke all on function public.journal_cleanup_completed(text) from public, anon, authenticated;
revoke all on function public.journal_cleanup_release(text) from public, anon, authenticated;
grant execute on function public.journal_cleanup_candidates() to service_role;
grant execute on function public.journal_cleanup_completed(text) to service_role;
grant execute on function public.journal_cleanup_release(text) to service_role;
