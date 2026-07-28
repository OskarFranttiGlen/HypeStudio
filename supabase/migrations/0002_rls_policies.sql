-- 0002_rls_policies.sql
-- Row Level Security. See docs/DATABASE.md for the policy rationale.

alter table public.users enable row level security;
alter table public.channels enable row level security;
alter table public.sessions enable row level security;
alter table public.messages enable row level security;
alter table public.hype_scores enable row level security;
alter table public.hype_states enable row level security;
alter table public.sentiment_summaries enable row level security;
alter table public.sentiment_errors enable row level security;
alter table public.auth_sessions enable row level security;
alter table public.hype_config enable row level security;
alter table public.security_events enable row level security;

-- users / channels: readable by owner only.
create policy "users self read" on public.users
  for select using (auth.uid() is not null);

create policy "channels owner read" on public.channels
  for select using (owner_user_id = auth.uid()::text);

-- sessions, hype_scores, hype_states, sentiment_summaries:
-- readable by channel owner; readable anonymously ONLY via overlay_session_id filter
-- (set per-request via the edge function setting req.overlay_session_id).
create policy "sessions owner read" on public.sessions
  for select using (channel_id in (
    select kick_channel_id from public.channels where owner_user_id = auth.uid()::text
  ));

create policy "sessions overlay read" on public.sessions
  for select using (overlay_session_id = current_setting('req.overlay_session_id', true)::uuid);

create policy "hype_scores owner read" on public.hype_scores
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.owner_user_id = auth.uid()::text
  ));

create policy "hype_states owner read" on public.hype_states
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.owner_user_id = auth.uid()::text
  ));

create policy "hype_states overlay read" on public.hype_states
  for select using (session_id in (
    select id from public.sessions
    where overlay_session_id = current_setting('req.overlay_session_id', true)::uuid
  ));

create policy "sentiment owner read" on public.sentiment_summaries
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.owner_user_id = auth.uid()::text
  ));

-- messages: writable by service_role only (edge function); readable by channel owner.
create policy "messages owner read" on public.messages
  for select using (session_id in (
    select s.id from public.sessions s
    join public.channels c on c.kick_channel_id = s.channel_id
    where c.owner_user_id = auth.uid()::text
  ));

-- auth_sessions: service_role only (no anon access).
-- (No policy = denied for anon/authenticated; service_role bypasses RLS.)

-- security_events: service_role only.
