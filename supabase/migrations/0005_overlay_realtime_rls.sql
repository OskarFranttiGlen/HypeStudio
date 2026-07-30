-- 0005_overlay_realtime_rls.sql
-- Anon Realtime on hype_states for active sessions (user-stable /overlay/[userId] URLs).
-- Server resolves session_id via service role; browser subscribes with session_id filter.

create policy "hype_states active overlay read" on public.hype_states
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.sessions s
      where s.id = hype_states.session_id
        and s.ended_at is null
    )
  );
