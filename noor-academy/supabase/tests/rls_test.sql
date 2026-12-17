-- =====================================================================
-- RLS / privilege tests for the v1.0 schema.
-- Run:  psql "$DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
-- Everything runs in one transaction and is rolled back.
-- Any failed expectation raises an exception and aborts the script.
-- =====================================================================
begin;

-- ---------- helpers -------------------------------------------------
create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

create function pg_temp.act_as_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
end $$;

create function pg_temp.expect_error(stmt text, expected_state text, label text)
returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'TEST FAILED (no error): %', label using errcode = 'P0001';
exception
  when sqlstate 'P0001' then raise;
  when others then
    if sqlstate <> expected_state then
      raise exception 'TEST FAILED (%): expected %, got % — %', label, expected_state, sqlstate, sqlerrm;
    end if;
    raise notice 'ok: %', label;
end $$;

create function pg_temp.expect(cond boolean, label text) returns void language plpgsql as $$
begin
  if cond is distinct from true then
    raise exception 'TEST FAILED: %', label;
  end if;
  raise notice 'ok: %', label;
end $$;

-- ---------- fixtures (as postgres) ----------------------------------
insert into auth.users (id, email, raw_user_meta_data, aud, role)
values
  ('00000000-0000-0000-0000-00000000000a', 'parent-a@test.local',
   '{"full_name":"Parent A","account_type":"parent","timezone":"Europe/London","locale":"en"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-00000000000b', 'parent-b@test.local',
   '{"full_name":"Parent B","account_type":"system_admin","timezone":"Not/AZone"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-00000000000c', 'student-c@test.local',
   '{"full_name":"Student C","account_type":"student"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000ad', 'acad@test.local', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000ee', 'sys@test.local', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000f1', 'teacher@test.local', '{}', 'authenticated', 'authenticated');

update public.profiles set role = 'academic_admin' where id = '00000000-0000-0000-0000-0000000000ad';
update public.profiles set role = 'system_admin'   where id = '00000000-0000-0000-0000-0000000000ee';
update public.profiles set role = 'teacher'        where id = '00000000-0000-0000-0000-0000000000f1';

insert into public.courses (slug, audience, title_ar, title_en, summary_ar, summary_en, description_ar,
  description_en, level_ar, level_en, duration_weeks, price_from_usd, is_published)
values ('hidden-draft', 'adults', 'مسودة', 'Draft', 's', 's', 'd', 'd', 'l', 'l', 4, 60, false);
select set_config('test.draft_id', (select id::text from public.courses where slug = 'hidden-draft'), false);

-- ---------- sign-up trigger -----------------------------------------
select pg_temp.expect(
  (select role = 'parent' and timezone = 'Europe/London' and locale = 'en'
     from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'signup creates parent profile with metadata');
select pg_temp.expect(
  (select role = 'parent' and timezone = 'Africa/Cairo'
     from public.profiles where id = '00000000-0000-0000-0000-00000000000b'),
  'signup cannot self-assign staff role; invalid timezone falls back to Cairo');
select pg_temp.expect(
  (select email = 'parent-a@test.local' from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'profile mirrors auth email');
update auth.users set email = 'parent-a2@test.local' where id = '00000000-0000-0000-0000-00000000000a';
select pg_temp.expect(
  (select email = 'parent-a2@test.local' from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'email change is synced to profile');
select pg_temp.expect(
  (select role = 'student' from public.profiles where id = '00000000-0000-0000-0000-00000000000c'),
  'signup as adult student');

-- ---------- anon -----------------------------------------------------
select pg_temp.act_as_anon();
select pg_temp.expect((select count(*) = 6 from public.courses), 'anon sees only published courses');
select pg_temp.expect((select count(*) = 3 from public.plans), 'anon sees active plans');
select pg_temp.expect_error('select * from public.profiles', '42501', 'anon cannot read profiles');
select pg_temp.expect_error('select * from public.trial_bookings', '42501', 'anon cannot read bookings');
select pg_temp.expect_error(
  $q$insert into public.courses (slug, audience, title_ar, title_en, summary_ar, summary_en, description_ar,
     description_en, level_ar, level_en, duration_weeks, price_from_usd) values
     ('x','kids','x','x','x','x','x','x','x','x',1,1)$q$, '42501', 'anon cannot create courses');
reset role;

-- ---------- parent A -------------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select pg_temp.expect((select count(*) = 1 from public.profiles), 'parent sees only own profile');
update public.profiles set full_name = 'Parent A Updated' where id = '00000000-0000-0000-0000-00000000000a';
select pg_temp.expect((select full_name = 'Parent A Updated' from public.profiles), 'parent edits own name');
select pg_temp.expect_error(
  $q$update public.profiles set role = 'system_admin' where id = '00000000-0000-0000-0000-00000000000a'$q$,
  '42501', 'parent cannot escalate own role');
select pg_temp.expect_error(
  $q$update public.profiles set email = 'x@y.z' where id = '00000000-0000-0000-0000-00000000000a'$q$,
  '42501', 'parent cannot edit mirrored email');
select pg_temp.expect_error(
  $q$select public.set_user_role('00000000-0000-0000-0000-00000000000a', 'system_admin')$q$,
  '42501', 'parent cannot call set_user_role');

insert into public.children (id, parent_id, first_name, birth_year)
values ('00000000-0000-0000-0000-0000000c41a1', '00000000-0000-0000-0000-00000000000a', 'Yusuf', 2019);
select pg_temp.expect_error(
  $q$insert into public.children (parent_id, first_name) values ('00000000-0000-0000-0000-00000000000b', 'Spoof')$q$,
  '42501', 'parent cannot add child to another parent');

insert into public.trial_bookings (booked_by, child_id, course_id, preferred_start, student_timezone)
select '00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000c41a1', id,
       now() + interval '2 days', 'Europe/London'
from public.courses where slug = 'kids-letters-and-sounds';
select pg_temp.expect((select count(*) = 1 from public.trial_bookings), 'parent books trial for own child');
select pg_temp.expect((select status = 'pending' from public.trial_bookings), 'new booking is pending');

select pg_temp.expect_error(
  $q$insert into public.trial_bookings (booked_by, course_id, preferred_start, student_timezone)
     select '00000000-0000-0000-0000-00000000000a', id, now() - interval '1 day', 'UTC'
     from public.courses where slug = 'kids-first-reading'$q$,
  '42501', 'booking in the past is rejected');
select pg_temp.expect_error(
  $q$insert into public.trial_bookings (booked_by, course_id, preferred_start, student_timezone, status)
     select '00000000-0000-0000-0000-00000000000a', id, now() + interval '1 day', 'UTC', 'confirmed'
     from public.courses where slug = 'kids-first-reading'$q$,
  '42501', 'booker cannot set status');
select pg_temp.expect_error(
  $q$insert into public.trial_bookings (booked_by, course_id, preferred_start, student_timezone)
     values ('00000000-0000-0000-0000-00000000000b',
             (select id from public.courses where slug = 'kids-first-reading'), now() + interval '1 day', 'UTC')$q$,
  '42501', 'cannot book on behalf of someone else');
-- RLS filters rows silently on UPDATE: verify the status did not change.
update public.trial_bookings set status = 'confirmed';
reset role;
select pg_temp.expect((select status = 'pending' from public.trial_bookings), 'parent update of status has no effect');

-- ---------- parent B (other family) ---------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
select pg_temp.expect((select count(*) = 0 from public.children), 'other parent cannot see A''s children');
select pg_temp.expect((select count(*) = 0 from public.trial_bookings), 'other parent cannot see A''s bookings');
select pg_temp.expect((select count(*) = 1 from public.profiles), 'other parent sees only own profile');
select pg_temp.expect_error(
  $q$insert into public.trial_bookings (booked_by, child_id, course_id, preferred_start, student_timezone)
     select '00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-0000000c41a1', id,
            now() + interval '1 day', 'UTC' from public.courses where slug = 'kids-first-reading'$q$,
  '23503', 'cannot book with another family''s child');
select pg_temp.expect_error(
  $q$insert into public.trial_bookings (booked_by, course_id, preferred_start, student_timezone)
     values ('00000000-0000-0000-0000-00000000000b', current_setting('test.draft_id')::uuid,
             now() + interval '1 day', 'UTC')$q$,
  '42501', 'cannot book an unpublished course');
reset role;

-- ---------- adult student --------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
select pg_temp.expect_error(
  $q$insert into public.children (parent_id, first_name) values ('00000000-0000-0000-0000-00000000000c', 'X')$q$,
  '42501', 'adult student cannot add children');
insert into public.trial_bookings (booked_by, course_id, preferred_start, student_timezone)
select '00000000-0000-0000-0000-00000000000c', id, now() + interval '3 days', 'America/New_York'
from public.courses where slug = 'adults-quranic-arabic';
select pg_temp.expect((select count(*) = 1 from public.trial_bookings), 'adult student books own trial');
reset role;

-- ---------- teacher --------------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f1');
select pg_temp.expect((select count(*) = 0 from public.trial_bookings), 'teacher sees no unassigned bookings');
select pg_temp.expect((select count(*) = 0 from public.courses where slug = 'hidden-draft'), 'teacher cannot see drafts');
reset role;

-- ---------- academic admin -------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000ad');
select pg_temp.expect((select count(*) = 2 from public.trial_bookings), 'academic admin sees all bookings');
select pg_temp.expect((select count(*) = 7 from public.courses), 'academic admin sees drafts');
select pg_temp.expect((select count(*) = 6 from public.profiles), 'academic admin sees all profiles');
update public.trial_bookings
   set status = 'confirmed', teacher_id = '00000000-0000-0000-0000-0000000000f1',
       meeting_url = 'https://meet.google.com/abc-defg-hij'
 where booked_by = '00000000-0000-0000-0000-00000000000a';
update public.plans set hourly_rate_usd = 1 where code = 'starter';
reset role;
select pg_temp.expect((select hourly_rate_usd = 12 from public.plans where code = 'starter'),
  'academic admin cannot change pricing');
select pg_temp.expect((select status = 'confirmed' from public.trial_bookings
   where booked_by = '00000000-0000-0000-0000-00000000000a'), 'academic admin confirms booking');

select pg_temp.act_as('00000000-0000-0000-0000-0000000000ad');
select pg_temp.expect_error(
  $q$select public.set_user_role('00000000-0000-0000-0000-00000000000a', 'teacher')$q$,
  '42501', 'academic admin cannot change roles');
reset role;

-- ---------- teacher after assignment ---------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f1');
select pg_temp.expect((select count(*) = 1 from public.trial_bookings), 'teacher sees assigned booking');
reset role;

-- ---------- system admin ---------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000ee');
update public.plans set hourly_rate_usd = 13 where code = 'starter';
select public.set_user_role('00000000-0000-0000-0000-00000000000b', 'teacher');
select pg_temp.expect_error(
  $q$select public.set_user_role('00000000-0000-0000-0000-0000000000ee', 'parent')$q$,
  '42501', 'system admin cannot demote self');
reset role;
select pg_temp.expect((select hourly_rate_usd = 13 from public.plans where code = 'starter'),
  'system admin changes pricing');
select pg_temp.expect((select role = 'teacher' from public.profiles where id = '00000000-0000-0000-0000-00000000000b'),
  'system admin assigns roles');

-- ---------- child removal keeps booking history -----------------------
delete from public.children where id = '00000000-0000-0000-0000-0000000c41a1';
select pg_temp.expect((select child_id is null from public.trial_bookings
   where booked_by = '00000000-0000-0000-0000-00000000000a'), 'removing a child keeps the booking');

\echo 'ALL RLS TESTS PASSED'
rollback;
