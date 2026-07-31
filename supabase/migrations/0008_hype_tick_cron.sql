-- Schedule hype-tick edge function every minute (decay + sentiment on spikes).
-- Edge function forwards to APP_URL/api/cron/hype-tick with CRON_SECRET.

create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

do $$
begin
	if exists (select 1 from cron.job where jobname = 'hype-tick-every-minute') then
		perform cron.unschedule('hype-tick-every-minute');
	end if;
end;
$$;

select cron.schedule(
	'hype-tick-every-minute',
	'* * * * *',
	$$
	select net.http_post(
		url := 'https://joeiqsddmwwwolubmtbg.supabase.co/functions/v1/hype-tick',
		headers := '{"Content-Type": "application/json"}'::jsonb,
		body := '{}'::jsonb,
		timeout_milliseconds := 30000
	) as request_id;
	$$
);
