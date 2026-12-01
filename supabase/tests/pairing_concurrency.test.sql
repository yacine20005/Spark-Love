begin;
-- Serialize concurrent copies of this test without blocking the RPC lock.
do $$ begin perform pg_advisory_xact_lock(19071994, 2); end $$;
create extension if not exists pgtap with schema extensions;
create extension if not exists dblink with schema extensions;
select plan(24);

create function pg_temp.wait_blocked(pid integer, required_blocker integer default null, excluded_blocker integer default null)
returns void language plpgsql as $$
declare deadline timestamptz := clock_timestamp() + interval '5 seconds';
begin
  loop
    perform pg_stat_clear_snapshot();
    if exists (
      select 1 from pg_stat_activity a
      where a.pid = wait_blocked.pid
        and cardinality(pg_blocking_pids(a.pid)) > 0
        and (required_blocker is null or required_blocker = any(pg_blocking_pids(a.pid)))
        and (excluded_blocker is null or excluded_blocker <> all(pg_blocking_pids(a.pid)))
    ) then return; end if;
    if clock_timestamp() > deadline then raise exception 'session % did not block', pid; end if;
    perform pg_sleep(0.01);
  end loop;
end $$;

create function pg_temp.join_race(partner_action text)
returns table (first_result text, first_error text, second_result text, second_error text,
               linked_count bigint, couple_count bigint)
language plpgsql as $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  ca uuid := gen_random_uuid();
  cb uuid := gen_random_uuid();
  code_a text := upper(replace(gen_random_uuid()::text, '-', ''));
  code_b text := upper(replace(gen_random_uuid()::text, '-', ''));
  -- Local Supabase's Docker network uses password authentication.
  conn text := format('host=%s port=%s dbname=%L user=postgres password=postgres',
                      inet_server_addr(), inet_server_port(), current_database());
  p1 integer;
  p2 integer;
  bb integer;
begin
  perform extensions.dblink_connect('fixture', conn);
  perform extensions.dblink_exec('fixture', format(
    'insert into auth.users (id, email) values (%L, %L), (%L, %L);
     insert into public.couples (id, invite_code) values (%L, %L), (%L, %L);
     update public.profiles set couple_id = case id when %L then %L::uuid else %L::uuid end
       where id in (%L, %L)',
    a, a::text || '@pairing.test', b, b::text || '@pairing.test',
    ca, code_a, cb, code_b, a, ca, cb, a, b));
  perform extensions.dblink_connect('block_a', conn);
  perform extensions.dblink_connect('block_b', conn);
  perform extensions.dblink_connect('join_a', conn);
  perform extensions.dblink_connect('join_b', conn);
  select pid into bb from extensions.dblink('block_b', 'select pg_backend_pid()') as t(pid integer);
  select pid into p1 from extensions.dblink('join_a', 'select pg_backend_pid()') as t(pid integer);
  select pid into p2 from extensions.dblink('join_b', 'select pg_backend_pid()') as t(pid integer);
  perform extensions.dblink_exec('block_a', 'begin');
  perform extensions.dblink_exec('block_b', 'begin');
  perform extensions.dblink_exec('block_a', format('update public.couples set together_since = together_since where id = %L', ca));
  perform extensions.dblink_exec('block_b', format('update public.couples set together_since = together_since where id = %L', cb));
  perform extensions.dblink_exec('join_a', format('set request.jwt.claims = %L', json_build_object('sub', a, 'role', 'authenticated')::text));
  perform extensions.dblink_exec('join_b', format('set request.jwt.claims = %L', json_build_object('sub', b, 'role', 'authenticated')::text));
  perform extensions.dblink_exec('join_a', 'set deadlock_timeout = ''100ms''; set statement_timeout = ''8s''');
  perform extensions.dblink_exec('join_b', 'set deadlock_timeout = ''100ms''; set statement_timeout = ''8s''');

  perform extensions.dblink_send_query('join_a', format('select public.join_couple(%L)', code_b));
  perform pg_temp.wait_blocked(p1, bb);
  perform extensions.dblink_send_query('join_b', case partner_action
    when 'leave' then 'select public.leave_couple()::text'
    when 'create' then 'select public.create_invite()'
    else format('select public.join_couple(%L)::text', code_a) end);
  perform pg_temp.wait_blocked(p2);
  perform extensions.dblink_exec('block_b', 'rollback');
  perform pg_temp.wait_blocked(p1, excluded_blocker => bb);
  perform extensions.dblink_exec('block_a', 'rollback');

  select result into first_result from extensions.dblink_get_result('join_a', false) as t(result text);
  first_error := extensions.dblink_error_message('join_a');
  select result into second_result from extensions.dblink_get_result('join_b', false) as t(result text);
  second_error := extensions.dblink_error_message('join_b');
  select n into linked_count from extensions.dblink('fixture', format(
    'select count(*) from public.profiles where id in (%L, %L) and couple_id = %L', a, b, cb)) as t(n bigint);
  select n into couple_count from extensions.dblink('fixture', format(
    'select count(*) from public.couples where id in (%L, %L)', ca, cb)) as t(n bigint);

  perform extensions.dblink_disconnect('join_a');
  perform extensions.dblink_disconnect('join_b');
  perform extensions.dblink_disconnect('block_a');
  perform extensions.dblink_disconnect('block_b');
  perform extensions.dblink_exec('fixture', format(
    'delete from public.couples where id in (%L, %L); delete from auth.users where id in (%L, %L)',
    ca, cb, a, b));
  perform extensions.dblink_disconnect('fixture');
  return next;
exception when query_canceled or others then
  -- Closing these sessions releases all test locks before removing fixtures.
  if 'join_a' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('join_a'); end if;
  if 'join_b' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('join_b'); end if;
  if 'block_a' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('block_a'); end if;
  if 'block_b' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('block_b'); end if;
  if 'fixture' = any(extensions.dblink_get_connections()) then
    perform extensions.dblink_exec('fixture', format(
      'delete from public.couples where id in (%L, %L); delete from auth.users where id in (%L, %L)',
      ca, cb, a, b));
    perform extensions.dblink_disconnect('fixture');
  end if;
  raise;
end $$;

create temp table cross_result as select * from pg_temp.join_race('join');
select ok(first_result is not null, 'first cross-invite completes') from cross_result;
select ok(first_error not like '%deadlock detected%' and second_error not like '%deadlock detected%',
          'cross-invites do not deadlock') from cross_result;
select ok(second_error like '%invalid_code%', 'second cross-invite is rejected as consumed') from cross_result;
select is(linked_count, 2::bigint, 'both users share the surviving couple') from cross_result;
select is(couple_count, 1::bigint, 'only the surviving couple remains') from cross_result;
create temp table join_leave_result as select * from pg_temp.join_race('leave');
select ok(first_result is not null, 'join completes before the invite owner leaves') from join_leave_result;
select is(second_error, 'OK', 'concurrent leave succeeds after join') from join_leave_result;
select is(linked_count, 0::bigint, 'leave unlinks both users after join') from join_leave_result;
select is(couple_count, 0::bigint, 'leave deletes the joined couple') from join_leave_result;
create temp table join_create_result as select * from pg_temp.join_race('create');
select ok(first_result is not null, 'join completes before the invite owner creates again') from join_create_result;
select ok(second_error like '%already_linked%', 'concurrent create rejects an already linked owner') from join_create_result;
select is(linked_count, 2::bigint, 'concurrent create preserves the joined membership') from join_create_result;
select is(couple_count, 1::bigint, 'concurrent create preserves only the joined couple') from join_create_result;

create function pg_temp.create_while_leaving(account_deletion boolean)
returns table (invite text, create_error text, leave_error text, unlinked boolean)
language plpgsql as $$
declare
  person uuid := gen_random_uuid();
  couple uuid := gen_random_uuid();
  code text := upper(replace(gen_random_uuid()::text, '-', ''));
  conn text := format('host=%s port=%s dbname=%L user=postgres password=postgres',
                      inet_server_addr(), inet_server_port(), current_database());
  p1 integer;
  p2 integer;
  blocker integer;
begin
  perform extensions.dblink_connect('fixture', conn);
  perform extensions.dblink_exec('fixture', format(
    'insert into auth.users (id, email) values (%L, %L);
     insert into public.couples (id, invite_code) values (%L, %L);
     update public.profiles set couple_id = %L where id = %L',
    person, person::text || '@pairing.test', couple, code, couple, person));
  perform extensions.dblink_connect('block_profile', conn);
  perform extensions.dblink_connect('create_invite', conn);
  perform extensions.dblink_connect('leave_couple', conn);
  select pid into blocker from extensions.dblink('block_profile', 'select pg_backend_pid()') as t(pid integer);
  select pid into p1 from extensions.dblink('create_invite', 'select pg_backend_pid()') as t(pid integer);
  select pid into p2 from extensions.dblink('leave_couple', 'select pg_backend_pid()') as t(pid integer);
  perform extensions.dblink_exec('block_profile', 'begin');
  perform extensions.dblink_exec('block_profile', format(
    'update public.profiles set display_name = display_name where id = %L', person));
  perform extensions.dblink_exec('create_invite', format(
    'set request.jwt.claims = %L', json_build_object('sub', person, 'role', 'authenticated')::text));
  perform extensions.dblink_exec('leave_couple', format(
    'set request.jwt.claims = %L', json_build_object('sub', person, 'role', 'authenticated')::text));
  perform extensions.dblink_exec('create_invite', 'set deadlock_timeout = ''100ms''; set statement_timeout = ''8s''');
  perform extensions.dblink_exec('leave_couple', 'set deadlock_timeout = ''100ms''; set statement_timeout = ''8s''');

  perform extensions.dblink_send_query('create_invite', 'select public.create_invite()');
  perform pg_temp.wait_blocked(p1, blocker);
  perform extensions.dblink_send_query('leave_couple', case when account_deletion
    then 'select public.delete_account()' else 'select public.leave_couple()' end);
  perform pg_temp.wait_blocked(p2);
  perform extensions.dblink_exec('block_profile', 'rollback');
  select result into invite from extensions.dblink_get_result('create_invite', false) as t(result text);
  create_error := extensions.dblink_error_message('create_invite');
  perform result from extensions.dblink_get_result('leave_couple', false) as t(result text);
  leave_error := extensions.dblink_error_message('leave_couple');
  select result into unlinked from extensions.dblink('fixture', format(
    'select not exists (select 1 from public.profiles where id = %L and couple_id is not null)
       and (exists (select 1 from public.profiles where id = %L)) = %L::boolean
       and not exists (select 1 from public.couples where id = %L)',
    person, person, not account_deletion, couple)) as t(result boolean);

  perform extensions.dblink_disconnect('create_invite');
  perform extensions.dblink_disconnect('leave_couple');
  perform extensions.dblink_disconnect('block_profile');
  perform extensions.dblink_exec('fixture', format(
    'delete from public.couples where id = %L; delete from auth.users where id = %L', couple, person));
  perform extensions.dblink_disconnect('fixture');
  return next;
exception when query_canceled or others then
  if 'create_invite' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('create_invite'); end if;
  if 'leave_couple' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('leave_couple'); end if;
  if 'block_profile' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('block_profile'); end if;
  if 'fixture' = any(extensions.dblink_get_connections()) then
    perform extensions.dblink_exec('fixture', format(
      'delete from public.couples where id = %L; delete from auth.users where id = %L', couple, person));
    perform extensions.dblink_disconnect('fixture');
  end if;
  raise;
end $$;

create temp table create_leave_result as select * from pg_temp.create_while_leaving(false);
select ok(invite is not null, 'create returns the pending invite before leave') from create_leave_result;
select is(create_error, 'OK', 'create succeeds while leave is concurrent') from create_leave_result;
select is(leave_error, 'OK', 'leave succeeds while create is concurrent') from create_leave_result;
select ok(unlinked, 'leave removes the pending couple and clears membership') from create_leave_result;
create temp table create_delete_result as select * from pg_temp.create_while_leaving(true);
select ok(invite is not null, 'create returns the pending invite before account deletion') from create_delete_result;
select is(create_error, 'OK', 'create succeeds while account deletion is concurrent') from create_delete_result;
select is(leave_error, 'OK', 'account deletion succeeds while create is concurrent') from create_delete_result;
select ok(unlinked, 'account deletion removes the profile and pending couple') from create_delete_result;

-- A journal insert checks the profile FK while a join holds the caller's row.
create function pg_temp.join_with_journal_insert()
returns table (inserted uuid, insert_error text, join_error text)
language plpgsql as $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  current_id uuid := gen_random_uuid();
  target_id uuid := gen_random_uuid();
  target_code text := upper(replace(gen_random_uuid()::text, '-', ''));
  conn text := format('host=%s port=%s dbname=%L user=postgres password=postgres',
                      inet_server_addr(), inet_server_port(), current_database());
  join_pid integer;
  blocker integer;
begin
  perform extensions.dblink_connect('fixture', conn);
  perform extensions.dblink_exec('fixture', format(
    'insert into auth.users (id, email) values (%L, %L), (%L, %L), (%L, %L);
     insert into public.couples (id, invite_code) values (%L, null), (%L, %L);
     update public.profiles set couple_id = case when id = %L then %L::uuid else %L::uuid end
       where id in (%L, %L, %L)',
    a, a::text || '@pairing.test', b, b::text || '@pairing.test', c, c::text || '@pairing.test',
    current_id, target_id, target_code, c, target_id, current_id, a, b, c));
  perform extensions.dblink_connect('block_target', conn);
  perform extensions.dblink_connect('join_user', conn);
  perform extensions.dblink_connect('insert_entry', conn);
  select pid into blocker from extensions.dblink('block_target', 'select pg_backend_pid()') as t(pid integer);
  select pid into join_pid from extensions.dblink('join_user', 'select pg_backend_pid()') as t(pid integer);
  perform extensions.dblink_exec('block_target', 'begin');
  perform extensions.dblink_exec('block_target', format(
    'update public.couples set together_since = together_since where id = %L', target_id));
  perform extensions.dblink_exec('join_user', format(
    'set request.jwt.claims = %L', json_build_object('sub', a, 'role', 'authenticated')::text));
  perform extensions.dblink_exec('join_user', 'set statement_timeout = ''8s''');
  perform extensions.dblink_exec('insert_entry', 'set statement_timeout = ''2s''');
  perform extensions.dblink_send_query('join_user', format('select public.join_couple(%L)', target_code));
  perform pg_temp.wait_blocked(join_pid, blocker);
  perform extensions.dblink_send_query('insert_entry', format(
    'insert into public.journal_entries (couple_id, user_id, kind, body)
     values (%L, %L, ''note'', ''concurrency fixture'') returning id', current_id, a));
  select result into inserted from extensions.dblink_get_result('insert_entry', false) as t(result uuid);
  insert_error := extensions.dblink_error_message('insert_entry');
  perform extensions.dblink_exec('block_target', 'rollback');
  perform result from extensions.dblink_get_result('join_user', false) as t(result uuid);
  join_error := extensions.dblink_error_message('join_user');
  perform extensions.dblink_disconnect('insert_entry');
  perform extensions.dblink_disconnect('join_user');
  perform extensions.dblink_disconnect('block_target');
  perform extensions.dblink_exec('fixture', format(
    'delete from public.couples where id in (%L, %L); delete from auth.users where id in (%L, %L, %L)',
    current_id, target_id, a, b, c));
  perform extensions.dblink_disconnect('fixture');
  return next;
exception when query_canceled or others then
  if 'insert_entry' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('insert_entry'); end if;
  if 'join_user' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('join_user'); end if;
  if 'block_target' = any(extensions.dblink_get_connections()) then perform extensions.dblink_disconnect('block_target'); end if;
  if 'fixture' = any(extensions.dblink_get_connections()) then
    perform extensions.dblink_exec('fixture', format(
      'delete from public.couples where id in (%L, %L); delete from auth.users where id in (%L, %L, %L)',
      current_id, target_id, a, b, c));
    perform extensions.dblink_disconnect('fixture');
  end if;
  raise;
end $$;

create temp table fk_result as select * from pg_temp.join_with_journal_insert();
select ok(inserted is not null, 'profile FK insert completes while join waits') from fk_result;
select is(insert_error, 'OK', 'profile FK check is not blocked by the join profile lock') from fk_result;
select ok(join_error like '%already_linked%', 'join still rejects a linked caller') from fk_result;
select * from finish();
rollback;
