-- ふよふよメモ: Supabase の SQL Editor に丸ごと貼って「Run」してください（1回だけ）。

create table if not exists public.genres (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  color text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.memos (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  text text not null default '',
  genre text,
  created_at timestamptz not null default now(),
  deadline_date date,
  deadline_time text,
  image_path text,
  file_path text,
  file_name text,
  x jsonb
);

-- 追加の列（タイトル、ゴミ箱）。あとから実行しても大丈夫
alter table public.memos add column if not exists title text;
alter table public.memos add column if not exists deleted_at timestamptz;
-- ジャンルの親子（細分化したジャンルを線でつなぐ）
alter table public.genres add column if not exists parent text;

create table if not exists public.settings (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  gemini_key text,
  gemini_model text
);

alter table public.genres   enable row level security;
alter table public.memos    enable row level security;
alter table public.settings enable row level security;

-- ログインした人にテーブルの操作を許可（どの行かは下のポリシーで本人分だけに絞る）
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.genres, public.memos, public.settings to authenticated;

-- 自分の行だけ読み書きできる
drop policy if exists "own genres" on public.genres;
create policy "own genres" on public.genres for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own memos" on public.memos;
create policy "own memos" on public.memos for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own settings" on public.settings;
create policy "own settings" on public.settings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- スマホとPCでリアルタイム同期
do $$ begin
  alter publication supabase_realtime add table public.genres;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.memos;
exception when duplicate_object then null; end $$;

-- 添付ファイル置き場（非公開。自分のフォルダだけ触れる）
insert into storage.buckets (id, name, public) values ('files', 'files', false)
  on conflict (id) do nothing;

drop policy if exists "own files select" on storage.objects;
create policy "own files select" on storage.objects for select to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "own files insert" on storage.objects;
create policy "own files insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "own files update" on storage.objects;
create policy "own files update" on storage.objects for update to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "own files delete" on storage.objects;
create policy "own files delete" on storage.objects for delete to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text);
