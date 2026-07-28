-- 0001_init.sql
-- Initial schema for Hype Studio. See docs/DATABASE.md for full reference.

create extension if not exists "pgcrypto";

-- ──────────────────────────────────────────────
-- users: mirror of KICK user identity (denormalized for fast joins)
-- ──────────────────────────────────────────────
create table public.users (
  kick_user_id text primary key,
  username text not null,
  display_name text,
  avatar_url text,
  account_created_at timestamptz,
  is_broadcaster boolean default false,
  is_moderator boolean default false,
  is_vip boolean default false,
  subscriber_tier smallint default 0,
  is_founder boolean default false,
  is_verified boolean default false,
  first_seen_at timestamptz default now(),
  last_seen_at timestamptz default now()
);

-- ──────────────────────────────────────────────
-- channels: one row per KICK channel
-- ──────────────────────────────────────────────
create table public.channels (
  kick_channel_id text primary key,
  owner_user_id text references public.users (kick_user_id),
  username text not null,
  webhook_subscription_id text,
  created_at timestamptz default now()
);

-- ──────────────────────────────────────────────
-- sessions: one row per stream session (go-live → stop-live)
-- ──────────────────────────────────────────────
create table public.sessions (
  id uuid primary key default gen_random_uuid (),
  channel_id text not null references public.channels (kick_channel_id),
  overlay_session_id uuid unique default gen_random_uuid (),
  started_at timestamptz not null,
  ended_at timestamptz,
  vod_url text,
  created_at timestamptz default now ()
);

create index idx_sessions_channel_started on public.sessions (channel_id, started_at desc);

-- ──────────────────────────────────────────────
-- messages: raw chat messages (high write volume)
-- ──────────────────────────────────────────────
create table public.messages (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.sessions (id),
  kick_message_id text,
  author_user_id text not null references public.users (kick_user_id),
  content text not null,
  created_at timestamptz not null,
  raw jsonb not null
);

create index idx_messages_session_created on public.messages (session_id, created_at);

-- ──────────────────────────────────────────────
-- hype_scores: time-series of hype_score samples (1/sec per session)
-- ──────────────────────────────────────────────
create table public.hype_scores (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.sessions (id),
  score numeric not null,
  state text not null check (state in ('idle', 'active', 'hyped', 'feral')),
  sampled_at timestamptz not null default now ()
);

create index idx_hype_scores_session_time on public.hype_scores (session_id, sampled_at);

-- ──────────────────────────────────────────────
-- hype_states: latest state per session (drives Realtime broadcast)
-- ──────────────────────────────────────────────
create table public.hype_states (
  session_id uuid primary key references public.sessions (id),
  state text not null check (state in ('idle', 'active', 'hyped', 'feral')),
  score numeric not null default 0,
  last_spike_at timestamptz,
  updated_at timestamptz not null default now ()
);

-- ──────────────────────────────────────────────
-- sentiment_summaries: Gemini output on hype spikes
-- ──────────────────────────────────────────────
create table public.sentiment_summaries (
  id uuid primary key default gen_random_uuid (),
  session_id uuid not null references public.sessions (id),
  summary text not null,
  sentiment text not null,
  topics text[] not null default '{}',
  confidence numeric check (confidence between 0 and 1),
  input_tokens int,
  output_tokens int,
  state text,
  hype_score numeric,
  created_at timestamptz not null default now ()
);

create index idx_sentiment_session_time on public.sentiment_summaries (session_id, created_at);

-- ──────────────────────────────────────────────
-- sentiment_errors: raw Gemini responses on parse failure
-- ──────────────────────────────────────────────
create table public.sentiment_errors (
  id uuid primary key default gen_random_uuid (),
  session_id uuid references public.sessions (id),
  raw_response text,
  error text,
  created_at timestamptz default now ()
);

-- ──────────────────────────────────────────────
-- auth_sessions: server-side session storage (Kick OAuth tokens)
-- ──────────────────────────────────────────────
create table public.auth_sessions (
  id uuid primary key default gen_random_uuid (),
  kick_user_id text not null,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  created_at timestamptz default now (),
  last_seen_at timestamptz default now ()
);

-- ──────────────────────────────────────────────
-- hype_config: per-session tuning overrides
-- ──────────────────────────────────────────────
create table public.hype_config (
  session_id uuid primary key references public.sessions (id),
  window_seconds int default 30,
  t1 numeric default 15,
  t2 numeric default 60,
  t3 numeric default 180,
  caption_enabled boolean default false,
  updated_at timestamptz default now ()
);

-- ──────────────────────────────────────────────
-- security_events: PKCE/state mismatch, invalid signatures, etc.
-- ──────────────────────────────────────────────
create table public.security_events (
  id uuid primary key default gen_random_uuid (),
  kind text not null,
  detail jsonb,
  ip inet,
  created_at timestamptz default now ()
);

-- ──────────────────────────────────────────────
-- updated_at triggers
-- ──────────────────────────────────────────────
create or replace function public.set_updated_at ()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now ();
  return new;
end;
$$;

create trigger trg_hype_states_updated_at
  before update on public.hype_states
  for each row execute function public.set_updated_at ();

create trigger trg_hype_config_updated_at
  before update on public.hype_config
  for each row execute function public.set_updated_at ();
