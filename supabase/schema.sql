-- ============================================================
-- TrustCircle — Complete Database Schema
-- Run this in full on a fresh Supabase project.
-- ============================================================

-- ─── Profiles ────────────────────────────────────────────────
create table profiles (
  id                  uuid references auth.users on delete cascade primary key,
  email               text unique not null,
  full_name           text not null,
  avatar_url          text,
  bio                 text,
  location            text,
  children_ages       text[],
  credits             integer default 10 not null,

  -- Verification
  is_verified         boolean default false,
  verification_status text default 'none'
                        check (verification_status in ('none','pending','verified','rejected')),

  -- Admin
  is_admin            boolean default false,
  is_super_admin      boolean default false,
  admin_roles         text[] default '{}',       -- e.g. ['verification_reviewer','playdate_moderator']
  admin_permissions   text[] default '{}',       -- computed union: ['verifications','playdates','users']

  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- ─── Playdates ───────────────────────────────────────────────
create table playdates (
  id               uuid default gen_random_uuid() primary key,
  host_id          uuid references profiles(id) on delete cascade not null,
  title            text not null,
  description      text,
  location         text not null,
  date             timestamptz not null,
  max_children     integer default 4,
  age_range_min    integer default 1,
  age_range_max    integer default 12,
  credits_required integer default 2,
  status           text default 'open' check (status in ('open','closed','cancelled')),
  created_at       timestamptz default now()
);

-- ─── Playdate attendees ───────────────────────────────────────
create table playdate_attendees (
  id          uuid default gen_random_uuid() primary key,
  playdate_id uuid references playdates(id) on delete cascade not null,
  parent_id   uuid references profiles(id) on delete cascade not null,
  status      text default 'pending' check (status in ('pending','confirmed','cancelled')),
  joined_at   timestamptz default now(),
  unique(playdate_id, parent_id)
);

-- ─── Credit transactions ──────────────────────────────────────
create table credit_transactions (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references profiles(id) on delete cascade not null,
  amount      integer not null,  -- positive = earned, negative = spent
  type        text not null check (type in ('earned','spent','bonus','registration')),
  description text not null,
  created_at  timestamptz default now()
);

-- ─── Identity verification requests ──────────────────────────
create table verification_requests (
  id               uuid default gen_random_uuid() primary key,
  user_id          uuid references profiles(id) on delete cascade not null unique,
  full_name        text not null,
  date_of_birth    text not null,
  address          text not null,
  id_type          text not null check (id_type in ('passport','drivers_license','national_id')),
  id_doc_url       text,                     -- base64 data URL of ID photo
  selfie_url       text,                     -- base64 data URL of selfie
  status           text default 'pending' check (status in ('pending','approved','rejected')),
  rejection_reason text,                     -- filled in by admin on rejection
  submitted_at     timestamptz default now(),
  reviewed_at      timestamptz
);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table profiles              enable row level security;
alter table playdates             enable row level security;
alter table playdate_attendees    enable row level security;
alter table credit_transactions   enable row level security;
alter table verification_requests enable row level security;

-- Profiles
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Admins can update any profile"
  on profiles for update using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- Playdates
create policy "Playdates are viewable by everyone"
  on playdates for select using (true);

create policy "Authenticated users can create playdates"
  on playdates for insert with check (auth.uid() = host_id);

create policy "Hosts can update their playdates"
  on playdates for update using (auth.uid() = host_id);

create policy "Admins can update any playdate"
  on playdates for update using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- Playdate attendees
create policy "Attendees viewable by authenticated users"
  on playdate_attendees for select using (auth.uid() is not null);

create policy "Users can join playdates"
  on playdate_attendees for insert with check (auth.uid() = parent_id);

create policy "Users can update their own attendance"
  on playdate_attendees for update using (auth.uid() = parent_id);

-- Credit transactions
create policy "Users can view own transactions"
  on credit_transactions for select using (auth.uid() = user_id);

create policy "Users can insert own transactions"
  on credit_transactions for insert with check (auth.uid() = user_id);

create policy "Admins can insert any transaction"
  on credit_transactions for insert with check (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- Verification requests
create policy "Users can manage own verification request"
  on verification_requests for all using (auth.uid() = user_id);

create policy "Admins can manage all verification requests"
  on verification_requests for all using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- ============================================================
-- Trigger: auto-create profile + welcome credits on signup
-- Runs as security definer to bypass RLS
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, credits, is_verified)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    10,
    false
  );

  insert into public.credit_transactions (user_id, amount, type, description)
  values (new.id, 10, 'registration', 'Welcome bonus — 10 free credits to get started!');

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- Initial setup: grant super admin (replace email as needed)
-- ============================================================
-- Run this AFTER your first user has registered:
--
-- update profiles
-- set is_super_admin = true,
--     is_admin       = true,
--     admin_roles    = array['general_admin'],
--     admin_permissions = array['verifications','playdates','users']
-- where email = 'ayoolaina@gmail.com';
