-- =====================================================================
-- Noor Arabic Academy — v1.0 core schema
-- Unified account (profiles + roles), children (managed by parent),
-- courses, subscription plans, trial bookings.
-- All authorization is enforced here with Row Level Security.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------
create type public.app_role as enum (
  'student',         -- adult learner
  'parent',          -- guardian who manages child learners
  'teacher',
  'academic_admin',
  'system_admin'
);

create type public.course_audience as enum ('kids', 'adults');

create type public.booking_status as enum (
  'pending',    -- submitted, waiting for the academy to assign a teacher/time
  'confirmed',  -- teacher and meeting link assigned
  'completed',
  'cancelled',
  'no_show'
);

-- ---------------------------------------------------------------------
-- Private helpers (schema is NOT exposed through the Data API)
-- ---------------------------------------------------------------------
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles: one row per auth user, created by trigger on sign-up
-- ---------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        public.app_role not null default 'parent',
  email       text not null default '',  -- mirror of auth.users.email for staff contact; synced by trigger
  full_name   text not null default '' check (char_length(full_name) <= 120),
  phone       text check (char_length(phone) <= 32),
  locale      text not null default 'ar' check (locale in ('ar', 'en')),
  timezone    text not null default 'Africa/Cairo' check (char_length(timezone) <= 64),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Role lookups used by policies. SECURITY DEFINER avoids recursive RLS on profiles.
create or replace function private.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = (select auth.uid());
$$;

create or replace function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    private.current_app_role() in ('academic_admin', 'system_admin'),
    false
  );
$$;

create or replace function private.is_system_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(private.current_app_role() = 'system_admin', false);
$$;

revoke all on function private.current_app_role() from public;
revoke all on function private.is_staff() from public;
revoke all on function private.is_system_admin() from public;
grant execute on function private.current_app_role() to anon, authenticated;
grant execute on function private.is_staff() to anon, authenticated;
grant execute on function private.is_system_admin() to anon, authenticated;

-- New auth user -> profile. Self sign-up can only ever produce 'parent' or 'student'.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta        jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  wanted_role text  := meta ->> 'account_type';
  wanted_tz   text  := meta ->> 'timezone';
  wanted_loc  text  := meta ->> 'locale';
begin
  insert into public.profiles (id, role, email, full_name, locale, timezone)
  values (
    new.id,
    case when wanted_role = 'student' then 'student'::public.app_role
         else 'parent'::public.app_role end,
    coalesce(new.email, ''),
    left(coalesce(meta ->> 'full_name', ''), 120),
    case when wanted_loc in ('ar', 'en') then wanted_loc else 'ar' end,
    case when exists (select 1 from pg_catalog.pg_timezone_names t where t.name = wanted_tz)
         then wanted_tz else 'Africa/Cairo' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.sync_user_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function private.sync_user_email();

-- ---------------------------------------------------------------------
-- children: learner profiles owned by a parent (minimal data by design)
-- ---------------------------------------------------------------------
create table public.children (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid not null references public.profiles (id) on delete cascade,
  first_name  text not null check (char_length(btrim(first_name)) between 1 and 60),
  birth_year  smallint check (birth_year between 2000 and 2100),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (id, parent_id)
);

create index children_parent_id_idx on public.children (parent_id);

create trigger children_set_updated_at
  before update on public.children
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------
-- courses: bilingual catalogue
-- ---------------------------------------------------------------------
create table public.courses (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  audience          public.course_audience not null,
  title_ar          text not null,
  title_en          text not null,
  summary_ar        text not null,
  summary_en        text not null,
  description_ar    text not null,
  description_en    text not null,
  level_ar          text not null,
  level_en          text not null,
  age_min           smallint check (age_min between 3 and 99),
  age_max           smallint check (age_max between 3 and 99),
  duration_weeks    smallint not null check (duration_weeks > 0),
  sessions_per_week smallint not null default 2 check (sessions_per_week between 1 and 7),
  session_minutes   smallint not null default 60 check (session_minutes between 15 and 180),
  price_from_usd    numeric(10, 2) not null check (price_from_usd >= 0),
  is_published      boolean not null default false,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (age_min is null or age_max is null or age_min <= age_max)
);

create index courses_published_idx on public.courses (is_published, sort_order);

create trigger courses_set_updated_at
  before update on public.courses
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------
-- plans: standard monthly packages (hours range × hourly rate)
-- ---------------------------------------------------------------------
create table public.plans (
  id               uuid primary key default gen_random_uuid(),
  code             text not null unique check (code ~ '^[a-z0-9_]+$'),
  name_ar          text not null,
  name_en          text not null,
  hours_min        smallint not null check (hours_min > 0),
  hours_max        smallint not null,
  hourly_rate_usd  numeric(10, 2) not null check (hourly_rate_usd > 0),
  is_featured      boolean not null default false,
  is_active        boolean not null default true,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (hours_min <= hours_max)
);

create trigger plans_set_updated_at
  before update on public.plans
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------
-- trial_bookings
-- ---------------------------------------------------------------------
create table public.trial_bookings (
  id                         uuid primary key default gen_random_uuid(),
  booked_by                  uuid not null references public.profiles (id) on delete cascade,
  child_id                   uuid,
  course_id                  uuid not null references public.courses (id),
  requested_plan             text references public.plans (code) on update cascade on delete set null,
  preferred_start            timestamptz not null,
  student_timezone           text not null check (char_length(student_timezone) <= 64),
  notes                      text check (char_length(notes) <= 1000),
  status                     public.booking_status not null default 'pending',
  teacher_id                 uuid references public.profiles (id) on delete set null,
  meeting_url                text check (meeting_url is null or meeting_url ~ '^https://'),
  confirmation_email_sent_at timestamptz,
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now(),
  -- a booking can only reference a child of the person who booked it
  foreign key (child_id, booked_by) references public.children (id, parent_id) on delete set null (child_id)
);

create index trial_bookings_booked_by_idx on public.trial_bookings (booked_by);
create index trial_bookings_child_id_idx on public.trial_bookings (child_id);
create index trial_bookings_course_id_idx on public.trial_bookings (course_id);
create index trial_bookings_teacher_id_idx on public.trial_bookings (teacher_id);
create index trial_bookings_status_idx on public.trial_bookings (status, preferred_start);

create trigger trial_bookings_set_updated_at
  before update on public.trial_bookings
  for each row execute function private.set_updated_at();

-- =====================================================================
-- Privileges: start from nothing, grant exactly what each role needs.
-- (Supabase's default privileges grant ALL on public tables otherwise.)
-- =====================================================================
revoke all on public.profiles, public.children, public.courses,
              public.plans, public.trial_bookings
  from anon, authenticated;

-- profiles: users may edit only their own non-privileged columns
grant select on public.profiles to authenticated;
grant update (full_name, phone, locale, timezone) on public.profiles to authenticated;

-- children: parent CRUD
grant select, insert, update, delete on public.children to authenticated;

-- catalogue: public read, staff write
grant select on public.courses, public.plans to anon, authenticated;
grant insert, update, delete on public.courses, public.plans to authenticated;

-- bookings: owners create a limited set of columns; staff manage
grant select on public.trial_bookings to authenticated;
grant insert (booked_by, child_id, course_id, requested_plan, preferred_start, student_timezone, notes)
  on public.trial_bookings to authenticated;
grant update on public.trial_bookings to authenticated;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.children       enable row level security;
alter table public.courses        enable row level security;
alter table public.plans          enable row level security;
alter table public.trial_bookings enable row level security;

-- profiles --------------------------------------------------------------
create policy "profiles: read own or staff"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_staff()));

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- children --------------------------------------------------------------
create policy "children: parent reads own, staff reads all"
  on public.children for select to authenticated
  using (parent_id = (select auth.uid()) or (select private.is_staff()));

create policy "children: parent adds"
  on public.children for insert to authenticated
  with check (
    parent_id = (select auth.uid())
    and (select private.current_app_role()) = 'parent'
  );

create policy "children: parent edits"
  on public.children for update to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));

create policy "children: parent removes"
  on public.children for delete to authenticated
  using (parent_id = (select auth.uid()));

-- courses ---------------------------------------------------------------
create policy "courses: published are public"
  on public.courses for select to anon, authenticated
  using (is_published or (select private.is_staff()));

create policy "courses: staff insert"
  on public.courses for insert to authenticated
  with check ((select private.is_staff()));

create policy "courses: staff update"
  on public.courses for update to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

create policy "courses: system admin delete"
  on public.courses for delete to authenticated
  using ((select private.is_system_admin()));

-- plans (pricing = payment settings -> system admin only) ---------------
create policy "plans: active are public"
  on public.plans for select to anon, authenticated
  using (is_active or (select private.is_staff()));

create policy "plans: system admin insert"
  on public.plans for insert to authenticated
  with check ((select private.is_system_admin()));

create policy "plans: system admin update"
  on public.plans for update to authenticated
  using ((select private.is_system_admin()))
  with check ((select private.is_system_admin()));

create policy "plans: system admin delete"
  on public.plans for delete to authenticated
  using ((select private.is_system_admin()));

-- trial_bookings --------------------------------------------------------
create policy "bookings: owner, assigned teacher or staff read"
  on public.trial_bookings for select to authenticated
  using (
    booked_by = (select auth.uid())
    or teacher_id = (select auth.uid())
    or (select private.is_staff())
  );

create policy "bookings: learner or parent creates own"
  on public.trial_bookings for insert to authenticated
  with check (
    booked_by = (select auth.uid())
    and (select private.current_app_role()) in ('parent', 'student')
    and preferred_start > now()
    and exists (
      select 1 from public.courses c
      where c.id = course_id and c.is_published
    )
  );

create policy "bookings: staff update"
  on public.trial_bookings for update to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- =====================================================================
-- RPC: role management (system admin only)
-- =====================================================================
create or replace function public.set_user_role(target_user uuid, new_role public.app_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_system_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if target_user = (select auth.uid()) then
    raise exception 'system admins cannot change their own role' using errcode = '42501';
  end if;
  update public.profiles set role = new_role where id = target_user;
  if not found then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;
