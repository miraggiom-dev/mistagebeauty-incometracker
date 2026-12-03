-- Mistage Beauty Income Tracker
-- Initial PostgreSQL schema for Supabase.
-- No demo users, incomes, payment methods, or business records are inserted.

create extension if not exists pgcrypto;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null unique references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  business_id uuid not null references public.businesses(id) on delete restrict,
  full_name text not null check (length(trim(full_name)) > 0),
  email text not null,
  role text not null check (role in ('owner', 'assistant')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, email)
);

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  name text not null check (length(trim(name)) > 0),
  color text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, name),
  unique (business_id, id)
);

create table if not exists public.incomes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  payment_method_id uuid not null,
  income_date date not null,
  amount numeric(12,2) not null check (amount > 0),
  note text not null default '',
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint incomes_payment_method_same_business_fk
    foreign key (business_id, payment_method_id)
    references public.payment_methods(business_id, id)
    on delete restrict
);

create table if not exists public.business_settings (
  business_id uuid primary key references public.businesses(id) on delete restrict,
  business_name text not null default '',
  owner_name text not null default '',
  description text not null default '',
  monthly_goal numeric(12,2) not null default 0 check (monthly_goal >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_business_id_idx on public.profiles(business_id);
create unique index if not exists profiles_one_owner_per_business_idx
  on public.profiles(business_id) where role = 'owner';
create index if not exists incomes_business_date_idx on public.incomes(business_id, income_date);
create index if not exists incomes_payment_method_idx on public.incomes(payment_method_id);
create index if not exists payment_methods_business_active_idx on public.payment_methods(business_id, is_active);

create or replace function public.enforce_business_owner_profile()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  expected_owner uuid;
begin
  select b.owner_user_id into expected_owner
  from public.businesses b
  where b.id = new.business_id;

  if expected_owner is null then
    raise exception 'Business does not exist';
  end if;

  if (new.role = 'owner' and new.id <> expected_owner)
     or (new.role <> 'owner' and new.id = expected_owner) then
    raise exception 'The business owner identity and owner profile must match';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_enforce_business_owner on public.profiles;
create trigger profiles_enforce_business_owner
before insert or update of id, business_id, role on public.profiles
for each row execute function public.enforce_business_owner_profile();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists businesses_set_updated_at on public.businesses;
create trigger businesses_set_updated_at before update on public.businesses
for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists payment_methods_set_updated_at on public.payment_methods;
create trigger payment_methods_set_updated_at before update on public.payment_methods
for each row execute function public.set_updated_at();

drop trigger if exists incomes_set_updated_at on public.incomes;
create trigger incomes_set_updated_at before update on public.incomes
for each row execute function public.set_updated_at();

drop trigger if exists business_settings_set_updated_at on public.business_settings;
create trigger business_settings_set_updated_at before update on public.business_settings
for each row execute function public.set_updated_at();

-- SECURITY DEFINER helpers avoid recursive RLS lookups on profiles.
create or replace function public.current_business_id()
returns uuid
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select p.business_id
  from public.profiles p
  where p.id = auth.uid() and p.is_active = true
  limit 1;
$$;

create or replace function public.current_business_role()
returns text
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid() and p.is_active = true
  limit 1;
$$;

create or replace function public.is_active_business_member(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.business_id = target_business_id
      and p.is_active = true
  );
$$;

create or replace function public.is_business_owner(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.business_id = target_business_id
      and p.role = 'owner'
      and p.is_active = true
  );
$$;

revoke all on function public.current_business_id() from public, anon;
revoke all on function public.current_business_role() from public, anon;
revoke all on function public.is_active_business_member(uuid) from public, anon;
revoke all on function public.is_business_owner(uuid) from public, anon;
grant execute on function public.current_business_id() to authenticated;
grant execute on function public.current_business_role() to authenticated;
grant execute on function public.is_active_business_member(uuid) to authenticated;
grant execute on function public.is_business_owner(uuid) to authenticated;

alter table public.businesses enable row level security;
alter table public.profiles enable row level security;
alter table public.payment_methods enable row level security;
alter table public.incomes enable row level security;
alter table public.business_settings enable row level security;

-- A member can read only their own business. Only the owner can change
-- the business record. Business creation is an administrative provisioning step.
drop policy if exists businesses_select_member on public.businesses;
create policy businesses_select_member on public.businesses
for select to authenticated
using (public.is_active_business_member(id));

-- Users can read their own profile; the owner can read their business team.
-- Profile creation, role changes and deactivation are trusted admin operations.
drop policy if exists profiles_select_self_or_owner on public.profiles;
create policy profiles_select_self_or_owner on public.profiles
for select to authenticated
using (
  id = auth.uid()
  or (
    business_id = public.current_business_id()
    and public.current_business_role() = 'owner'
  )
);

-- Payment methods: all active members can read; only owner can mutate.
drop policy if exists payment_methods_select_member on public.payment_methods;
create policy payment_methods_select_member on public.payment_methods
for select to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists payment_methods_insert_owner on public.payment_methods;
create policy payment_methods_insert_owner on public.payment_methods
for insert to authenticated
with check (public.is_business_owner(business_id));

drop policy if exists payment_methods_update_owner on public.payment_methods;
create policy payment_methods_update_owner on public.payment_methods
for update to authenticated
using (public.is_business_owner(business_id))
with check (public.is_business_owner(business_id));

drop policy if exists payment_methods_delete_owner on public.payment_methods;
create policy payment_methods_delete_owner on public.payment_methods
for delete to authenticated
using (public.is_business_owner(business_id));

-- Both roles can read and register incomes. Only owner can update/delete.
drop policy if exists incomes_select_member on public.incomes;
create policy incomes_select_member on public.incomes
for select to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists incomes_insert_member on public.incomes;
create policy incomes_insert_member on public.incomes
for insert to authenticated
with check (
  public.is_active_business_member(business_id)
  and created_by = auth.uid()
  and exists (
    select 1 from public.payment_methods pm
    where pm.id = payment_method_id
      and pm.business_id = incomes.business_id
      and pm.is_active = true
  )
);

drop policy if exists incomes_update_owner on public.incomes;
create policy incomes_update_owner on public.incomes
for update to authenticated
using (public.is_business_owner(business_id))
with check (
  public.is_business_owner(business_id)
  and exists (
    select 1 from public.payment_methods pm
    where pm.id = payment_method_id
      and pm.business_id = incomes.business_id
  )
);

drop policy if exists incomes_delete_owner on public.incomes;
create policy incomes_delete_owner on public.incomes
for delete to authenticated
using (public.is_business_owner(business_id));

-- Only the owner can read/change business configuration.
drop policy if exists business_settings_select_member on public.business_settings;
create policy business_settings_select_member on public.business_settings
for select to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists business_settings_insert_owner on public.business_settings;
create policy business_settings_insert_owner on public.business_settings
for insert to authenticated
with check (public.is_business_owner(business_id));

drop policy if exists business_settings_update_owner on public.business_settings;
create policy business_settings_update_owner on public.business_settings
for update to authenticated
using (public.is_business_owner(business_id))
with check (public.is_business_owner(business_id));

-- No public/anon access. RLS remains the row-level authorization boundary.
grant usage on schema public to authenticated;
grant select on public.businesses to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.payment_methods to authenticated;
grant select, insert, update, delete on public.incomes to authenticated;
grant select, insert, update on public.business_settings to authenticated;
