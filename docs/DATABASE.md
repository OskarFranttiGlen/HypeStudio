# Database Schema

Postgres on Supabase. Migrations live in `supabase/migrations/` and are numbered sequentially.

## Tables

### `users`

Mirror of KICK user identity (denormalized for fast joins).

```sql
CREATE TABLE users (
  kick_user_id text PRIMARY KEY,
  username text NOT NULL,
  display_name text,
  avatar_url text,
  account_created_at timestamptz,
  is_broadcaster boolean DEFAULT false,
  is_moderator boolean DEFAULT false,
  is_vip boolean DEFAULT false,
  subscriber_tier smallint DEFAULT 0,  -- 0,1,2,3
  is_founder boolean DEFAULT false,
  is_verified boolean DEFAULT false,
  first_seen_at timestamptz DEFAULT now(),
  last_seen_at timestamptz DEFAULT now()
);
```

### `channels`

One row per KICK channel.

```sql
CREATE TABLE channels (
  kick_channel_id text PRIMARY KEY,
  owner_user_id text REFERENCES users(kick_user_id),
  username text NOT NULL,
  webhook_subscription_id text,
  created_at timestamptz DEFAULT now()
);
```

### `sessions`

One row per stream session (a "go-live" → "stop-live" window).

```sql
CREATE TABLE sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id text NOT NULL REFERENCES channels(kick_channel_id),
  overlay_session_id uuid UNIQUE DEFAULT gen_random_uuid(),  -- the unguessable overlay URL secret
  started_at timestamptz NOT NULL,
  ended_at timestamptz,
  vod_url text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_sessions_channel_started ON sessions(channel_id, started_at DESC);
```

### `messages`

Raw chat messages. High write volume; partition by day if needed.

```sql
CREATE TABLE messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  session_id uuid NOT NULL REFERENCES sessions(id),
  kick_message_id text,
  author_user_id text NOT NULL REFERENCES users(kick_user_id),
  content text NOT NULL,
  created_at timestamptz NOT NULL,
  raw jsonb NOT NULL  -- full webhook payload for debugging
);

CREATE INDEX idx_messages_session_created ON messages(session_id, created_at);
```

### `hype_scores`

Time-series of hype_score samples (1 per second per session).

```sql
CREATE TABLE hype_scores (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  session_id uuid NOT NULL REFERENCES sessions(id),
  score numeric NOT NULL,
  state text NOT NULL CHECK (state IN ('idle','active','hyped','feral')),
  sampled_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_hype_scores_session_time ON hype_scores(session_id, sampled_at);
```

### `hype_states`

Latest state per session (single row, upserted). Drives Realtime broadcast.

```sql
CREATE TABLE hype_states (
  session_id uuid PRIMARY KEY REFERENCES sessions(id),
  state text NOT NULL CHECK (state IN ('idle','active','hyped','feral')),
  score numeric NOT NULL DEFAULT 0,
  last_spike_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

### `sentiment_summaries`

```sql
CREATE TABLE sentiment_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES sessions(id),
  summary text NOT NULL,
  sentiment text NOT NULL,
  topics text[] NOT NULL DEFAULT '{}',
  confidence numeric CHECK (confidence BETWEEN 0 AND 1),
  input_tokens int,
  output_tokens int,
  state text,
  hype_score numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_sentiment_session_time ON sentiment_summaries(session_id, created_at);
```

### `sentiment_errors`

```sql
CREATE TABLE sentiment_errors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions(id),
  raw_response text,
  error text,
  created_at timestamptz DEFAULT now()
);
```

### `auth_sessions`

See `docs/KICK_OAUTH.md`.

### `hype_config`

Per-session tuning overrides.

```sql
CREATE TABLE hype_config (
  session_id uuid PRIMARY KEY REFERENCES sessions(id),
  window_seconds int DEFAULT 30,
  t1 numeric DEFAULT 15,
  t2 numeric DEFAULT 60,
  t3 numeric DEFAULT 180,
  caption_enabled boolean DEFAULT false,
  updated_at timestamptz DEFAULT now()
);

-- Default row template (no session_id) for cold start
INSERT INTO hype_config (session_id, window_seconds, t1, t2, t3)
VALUES (NULL, 30, 15, 60, 180);
```

### `security_events`

```sql
CREATE TABLE security_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,  -- 'pkce_mismatch', 'state_mismatch', 'invalid_signature', ...
  detail jsonb,
  ip inet,
  created_at timestamptz DEFAULT now()
);
```

## Row Level Security

- `users`, `channels`: readable by owner only (RLS on `owner_user_id = auth.uid()`).
- `sessions`, `hype_scores`, `hype_states`, `sentiment_summaries`: readable by channel owner; **readable by anonymous only via the `overlay_session_id` filter** (RLS policy allows select where `overlay_session_id = current_setting('req.overlay_session_id')` — set per-request via edge function).
- `messages`: writable by `service_role` only (edge function); readable by channel owner.
- `auth_sessions`: writable/readable by `service_role` only.

## Realtime

Publication configured via Supabase dashboard / migration:

- `hype_states` → broadcast on UPDATE → channel `hype:<overlay_session_id>`.
- `sentiment_summaries` → broadcast on INSERT → channel `sentiment:<overlay_session_id>`.

## Migrations

```
supabase/migrations/
├── 0001_init.sql
├── 0002_hype_config.sql
├── 0003_rls_policies.sql
├── 0004_realtime_publications.sql
└── 0005_indexes.sql
```
