-- Prevent duplicate Kick chat messages within a session.

create unique index if not exists idx_messages_session_kick_message_id
  on public.messages (session_id, kick_message_id)
  where kick_message_id is not null;
