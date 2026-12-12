-- FinSight AI ATF Warmup - Supabase tables + Row Level Security
-- Run this in Supabase SQL Editor, in order.

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  done boolean default false,
  due_date date,
  created_at timestamptz default now()
);

alter table public.lists enable row level security;
alter table public.items enable row level security;

drop policy if exists "lists select own" on public.lists;
drop policy if exists "lists insert own" on public.lists;
drop policy if exists "lists update own" on public.lists;
drop policy if exists "lists delete own" on public.lists;

create policy "lists select own" on public.lists for select using (auth.uid() = user_id);
create policy "lists insert own" on public.lists for insert with check (auth.uid() = user_id);
create policy "lists update own" on public.lists for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "lists delete own" on public.lists for delete using (auth.uid() = user_id);

drop policy if exists "items select own" on public.items;
drop policy if exists "items insert own" on public.items;
drop policy if exists "items update own" on public.items;
drop policy if exists "items delete own" on public.items;

create policy "items select own" on public.items for select using (auth.uid() = user_id);
create policy "items insert own" on public.items for insert with check (auth.uid() = user_id);
create policy "items update own" on public.items for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "items delete own" on public.items for delete using (auth.uid() = user_id);