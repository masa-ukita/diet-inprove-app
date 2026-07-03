-- ============================================================
-- 食生活改善アプリ: Supabase スキーマ
-- Supabaseダッシュボード > SQL Editor で、このファイルの内容を
-- そのまま貼り付けて実行してください。
-- ============================================================

-- ---------- profiles: 身体情報・目標 ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  height_cm numeric not null,
  weight_kg numeric not null,
  target_weight_kg numeric not null,
  age integer not null,
  sex text not null check (sex in ('male','female')),
  activity_level text not null check (
    activity_level in ('sedentary','light','moderate','active','very_active')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: select own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles: delete own" on public.profiles
  for delete using (auth.uid() = id);

-- ---------- weight_logs: 体重履歴 ----------
create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  weight_kg numeric not null,
  recorded_at date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists weight_logs_user_recorded_idx
  on public.weight_logs (user_id, recorded_at);

alter table public.weight_logs enable row level security;

create policy "weight_logs: select own" on public.weight_logs
  for select using (auth.uid() = user_id);
create policy "weight_logs: insert own" on public.weight_logs
  for insert with check (auth.uid() = user_id);
create policy "weight_logs: update own" on public.weight_logs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "weight_logs: delete own" on public.weight_logs
  for delete using (auth.uid() = user_id);

-- ---------- meals: 食事記録＋AI解析結果 ----------
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  photo_path text not null,
  dish_name text,
  calories numeric,
  protein_g numeric,
  fat_g numeric,
  carbs_g numeric,
  ingredients jsonb not null default '[]'::jsonb,
  deficient_nutrients jsonb not null default '[]'::jsonb,
  suggested_foods jsonb not null default '[]'::jsonb,
  ai_raw jsonb,
  is_edited boolean not null default false,
  eaten_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists meals_user_eaten_idx
  on public.meals (user_id, eaten_at);

alter table public.meals enable row level security;

create policy "meals: select own" on public.meals
  for select using (auth.uid() = user_id);
create policy "meals: insert own" on public.meals
  for insert with check (auth.uid() = user_id);
create policy "meals: update own" on public.meals
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "meals: delete own" on public.meals
  for delete using (auth.uid() = user_id);

-- ---------- storage: meal-photos バケット(非公開) ----------
insert into storage.buckets (id, name, public)
values ('meal-photos', 'meal-photos', false)
on conflict (id) do nothing;

-- パス規約は {user_id}/{filename} とし、先頭フォルダが自分のuidと一致する
-- ファイルのみ読み書きできるようにする。
create policy "meal-photos: select own" on storage.objects
  for select using (
    bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "meal-photos: insert own" on storage.objects
  for insert with check (
    bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "meal-photos: update own" on storage.objects
  for update using (
    bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "meal-photos: delete own" on storage.objects
  for delete using (
    bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
