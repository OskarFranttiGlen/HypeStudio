-- 0003_realtime_publications.sql
-- Realtime broadcast config. See docs/OVERLAY_PROTOCOL.md.

-- Broadcast hype_states UPDATE → channel hype:<overlay_session_id>
-- Broadcast sentiment_summaries INSERT → channel sentiment:<overlay_session_id>
-- (Supabase Realtime picks up changes via the publication; the client subscribes
--  to filtered postgres_changes events — see docs/OVERLAY_PROTOCOL.md.)

-- The default supabase_realtime publication only covers public tables.
-- Add the tables we need broadcast on:
alter publication supabase_realtime add table public.hype_states;
alter publication supabase_realtime add table public.sentiment_summaries;
