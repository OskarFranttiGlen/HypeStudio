alter table public.sentiment_summaries
  add column if not exists suggested_action text;
