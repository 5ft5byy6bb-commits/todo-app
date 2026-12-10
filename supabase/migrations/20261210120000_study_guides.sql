-- AI study guides written by Ollie. Created and filled in only by the study-guide edge function;
-- users can read and delete their own.
create table public.study_guides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject text not null default '',
  test_date date not null,
  topics text[] not null,
  lang text not null default 'en',
  status text not null default 'pending' check (status in ('pending', 'ready', 'failed')),
  content jsonb,
  created_at timestamptz not null default now()
);

create index study_guides_user_created on public.study_guides (user_id, created_at desc);

alter table public.study_guides enable row level security;

create policy "Read own study guides" on public.study_guides
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Delete own study guides" on public.study_guides
  for delete to authenticated using ((select auth.uid()) = user_id);
