-- User-scoped studio settings (pets, overlay, weights, features) + Storage for sprites.

create table if not exists public.studio_settings (
  auth_user_id uuid primary key references auth.users (id) on delete cascade,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger trg_studio_settings_updated_at
  before update on public.studio_settings
  for each row execute function public.set_updated_at ();

alter table public.studio_settings enable row level security;

create policy "studio_settings owner read" on public.studio_settings
  for select using (auth_user_id = auth.uid());

create policy "studio_settings owner insert" on public.studio_settings
  for insert with check (auth_user_id = auth.uid());

create policy "studio_settings owner update" on public.studio_settings
  for update using (auth_user_id = auth.uid());

create policy "studio_settings owner delete" on public.studio_settings
  for delete using (auth_user_id = auth.uid());

-- Public read for overlay (service role / anon reads via signed URLs preferred;
-- allow authenticated owner + public read of own objects under user folder).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pet-sprites',
  'pet-sprites',
  true,
  2000000,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Path convention: {auth_user_id}/{state}.{ext}
create policy "pet sprites public read"
  on storage.objects for select
  using (bucket_id = 'pet-sprites');

create policy "pet sprites owner insert"
  on storage.objects for insert
  with check (
    bucket_id = 'pet-sprites'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "pet sprites owner update"
  on storage.objects for update
  using (
    bucket_id = 'pet-sprites'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "pet sprites owner delete"
  on storage.objects for delete
  using (
    bucket_id = 'pet-sprites'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
