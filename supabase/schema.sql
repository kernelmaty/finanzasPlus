create extension if not exists pgcrypto;

create type public.transaction_type as enum ('expense', 'income');
create type public.payment_method as enum ('cash', 'debit_card', 'credit_card', 'wallet');

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  currency_code text not null default 'ARS',
  timezone text not null default 'America/Argentina/Buenos_Aires',
  inflation_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type public.transaction_type not null,
  color text not null default '#0f766e',
  icon text not null default 'default',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_unique_name_per_user unique (user_id, name, type)
);

create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  provider text not null,
  balance numeric(14, 2) not null default 0 check (balance >= 0),
  monthly_yield_rate numeric(5, 2) not null default 0 check (monthly_yield_rate >= 0),
  color text not null default '#0f766e',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  brand text not null,
  limit_amount numeric(14, 2) not null default 0 check (limit_amount >= 0),
  closing_day integer not null check (closing_day between 1 and 31),
  due_day integer not null check (due_day between 1 and 31),
  color text not null default '#2563eb',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  wallet_id uuid references public.wallets(id) on delete set null,
  credit_card_id uuid references public.credit_cards(id) on delete set null,
  amount numeric(14, 2) not null check (amount > 0),
  date date not null,
  type public.transaction_type not null,
  payment_method public.payment_method not null,
  notes text not null default '',
  inflation_rate numeric(5, 2),
  adjusted_amount numeric(14, 2),
  installments_count integer check (installments_count is null or installments_count >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.installments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  credit_card_id uuid not null references public.credit_cards(id) on delete cascade,
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  purchase_name text not null,
  purchase_date date not null,
  total_installments integer not null check (total_installments >= 1),
  installment_number integer not null check (installment_number >= 1),
  amount numeric(14, 2) not null check (amount > 0),
  due_month text not null check (due_month ~ '^\d{4}-\d{2}$'),
  is_paid boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint installments_unique_position unique (transaction_id, installment_number)
);

create index if not exists idx_categories_user_id on public.categories(user_id);
create index if not exists idx_wallets_user_id on public.wallets(user_id);
create index if not exists idx_credit_cards_user_id on public.credit_cards(user_id);
create index if not exists idx_transactions_user_id_date on public.transactions(user_id, date desc);
create index if not exists idx_transactions_category_id on public.transactions(category_id);
create index if not exists idx_installments_user_id_due_month on public.installments(user_id, due_month);
create index if not exists idx_installments_card_id on public.installments(credit_card_id);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_profiles_updated_at on public.user_profiles;
create trigger trg_user_profiles_updated_at
before update on public.user_profiles
for each row execute function public.handle_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.handle_updated_at();

drop trigger if exists trg_wallets_updated_at on public.wallets;
create trigger trg_wallets_updated_at
before update on public.wallets
for each row execute function public.handle_updated_at();

drop trigger if exists trg_credit_cards_updated_at on public.credit_cards;
create trigger trg_credit_cards_updated_at
before update on public.credit_cards
for each row execute function public.handle_updated_at();

drop trigger if exists trg_transactions_updated_at on public.transactions;
create trigger trg_transactions_updated_at
before update on public.transactions
for each row execute function public.handle_updated_at();

drop trigger if exists trg_installments_updated_at on public.installments;
create trigger trg_installments_updated_at
before update on public.installments
for each row execute function public.handle_updated_at();

create or replace function public.seed_default_categories(target_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.categories (user_id, name, type, color, icon, is_default)
  values
    (target_user, 'Sueldo', 'income', '#2563eb', 'salary', true),
    (target_user, 'Freelance', 'income', '#14b8a6', 'freelance', true),
    (target_user, 'Ahorro', 'income', '#16a34a', 'savings', true),
    (target_user, 'Comida', 'expense', '#0f766e', 'food', true),
    (target_user, 'Supermercado', 'expense', '#22c55e', 'groceries', true),
    (target_user, 'Salud', 'expense', '#f97316', 'health', true),
    (target_user, 'Vivienda', 'expense', '#475569', 'housing', true),
    (target_user, 'Transporte', 'expense', '#8b5cf6', 'mobility', true),
    (target_user, 'Suscripciones', 'expense', '#ec4899', 'subscriptions', true)
  on conflict do nothing;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  perform public.seed_default_categories(new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.user_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.wallets enable row level security;
alter table public.credit_cards enable row level security;
alter table public.transactions enable row level security;
alter table public.installments enable row level security;

create policy "profiles_select_own"
on public.user_profiles
for select
using (auth.uid() = id);

create policy "profiles_insert_own"
on public.user_profiles
for insert
with check (auth.uid() = id);

create policy "profiles_update_own"
on public.user_profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "categories_all_own"
on public.categories
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "wallets_all_own"
on public.wallets
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "credit_cards_all_own"
on public.credit_cards
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "transactions_all_own"
on public.transactions
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "installments_all_own"
on public.installments
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
