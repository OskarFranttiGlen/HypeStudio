-- Bridge Supabase Auth users to Kick domain rows and fix RLS ownership checks.

alter table public.channels
  add column if not exists auth_user_id uuid unique references auth.users (id) on delete cascade,
  add column if not exists kick_access_token text,
  add column if not exists kick_token_expires_at timestamptz;

create index if not exists idx_channels_auth_user_id on public.channels (auth_user_id);

-- channels
drop policy if exists "channels owner read" on public.channels;
drop policy if exists "channels owner insert" on public.channels;
drop policy if exists "channels owner update" on public.channels;

create policy "channels owner read" on public.channels
  for select using (auth_user_id = auth.uid());

create policy "channels owner insert" on public.channels
  for insert with check (auth_user_id = auth.uid());

create policy "channels owner update" on public.channels
  for update using (auth_user_id = auth.uid());

-- sessions
drop policy if exists "sessions owner read" on public.sessions;
drop policy if exists "sessions owner insert" on public.sessions;
drop policy if exists "sessions owner update" on public.sessions;

create policy "sessions owner read" on public.sessions
  for select using (channel_id in (
    select kick_channel_id from public.channels where auth_user_id = auth.uid()
  ));

create policy "sessions owner insert" on public.sessions
  for insert with check (channel_id in (
    select kick_channel_id from public.channels where auth_user_id = auth.uid()
  ));

create policy "sessions owner update" on public.sessions
  for update using (channel_id in (
    select kick_channel_id from public.channels where auth_user_id = auth.uid()
  ));

-- hype_scores
drop policy if exists "hype_scores owner read" on public.hype_scores;
create policy "hype_scores owner read" on public.hype_scores
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.auth_user_id = auth.uid()
  ));

-- hype_states
drop policy if exists "hype_states owner read" on public.hype_states;
create policy "hype_states owner read" on public.hype_states
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.auth_user_id = auth.uid()
  ));

-- sentiment
drop policy if exists "sentiment owner read" on public.sentiment_summaries;
create policy "sentiment owner read" on public.sentiment_summaries
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.auth_user_id = auth.uid()
  ));

-- messages
drop policy if exists "messages owner read" on public.messages;
create policy "messages owner read" on public.messages
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.auth_user_id = auth.uid()
  ));

-- hype_config
create policy "hype_config owner read" on public.hype_config
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.auth_user_id = auth.uid()
  ));

create policy "hype_config owner write" on public.hype_config
  for all using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.auth_user_id = auth.uid()
  ));
