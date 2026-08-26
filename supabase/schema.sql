-- カレンダースタンプ用スキーマ
-- Supabase Dashboard → SQL Editor に貼り付けて実行する。

create table if not exists public.stamps (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  stamped_on  date not null,
  created_at  timestamptz not null default now(),
  -- 1 日 1 個をデータベース側で保証する
  constraint stamps_user_day_unique unique (user_id, stamped_on)
);

create index if not exists stamps_user_date_idx
  on public.stamps (user_id, stamped_on desc);

alter table public.stamps enable row level security;

drop policy if exists "stamps are viewable by owner" on public.stamps;
create policy "stamps are viewable by owner"
  on public.stamps for select
  using (auth.uid() = user_id);

drop policy if exists "stamps are insertable by owner" on public.stamps;
create policy "stamps are insertable by owner"
  on public.stamps for insert
  with check (auth.uid() = user_id);

drop policy if exists "stamps are deletable by owner" on public.stamps;
create policy "stamps are deletable by owner"
  on public.stamps for delete
  using (auth.uid() = user_id);
