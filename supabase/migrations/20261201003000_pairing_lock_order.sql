-- Pairing deletes cascade into profiles, so all membership RPCs must serialize
-- before taking either profile or couple row locks.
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
  perform pg_catalog.pg_advisory_xact_lock(19071994, 1);
  select couple_id into current_couple from public.profiles where id = me for no key update;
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
  perform pg_catalog.pg_advisory_xact_lock(19071994, 1);
  select couple_id into current_couple from public.profiles where id = me for no key update;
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

create or replace function public.leave_couple()
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(19071994, 1);
  delete from public.couples where id = private.my_couple_id();
end $$;

create or replace function public.delete_account()
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(19071994, 1);
  delete from public.couples where id = private.my_couple_id();
  delete from auth.users where id = auth.uid();
end $$;
