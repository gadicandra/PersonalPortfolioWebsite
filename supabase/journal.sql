-- Run once in Supabase → SQL Editor.
create extension if not exists moddatetime schema extensions;

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  entry_date date not null,
  mood smallint check (mood between 1 and 5),
  energy smallint check (energy between 1 and 5),
  feelings text[] not null default '{}',
  gratitude text[] not null default '{}',
  prompt text,
  prompt_answer text,
  body text,
  kindness text,
  intention text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date) -- one entry per day; also the index for month queries
);

alter table public.journal_entries enable row level security;

create policy "own rows only" on public.journal_entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create trigger journal_entries_updated_at
  before update on public.journal_entries
  for each row execute procedure extensions.moddatetime(updated_at);
