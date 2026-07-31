#!/usr/bin/env bash
# Deploy hype-tick cron pipeline to Supabase (run after `supabase login`).
set -euo pipefail

PROJECT_REF="${SUPABASE_PROJECT_REF:-joeiqsddmwwwolubmtbg}"
APP_URL="${APP_URL:-https://hypestudio.vercel.app}"

if [[ -z "${CRON_SECRET:-}" ]]; then
	echo "Set CRON_SECRET (must match Vercel production)." >&2
	exit 1
fi

supabase link --project-ref "$PROJECT_REF"
supabase secrets set "APP_URL=$APP_URL" "CRON_SECRET=$CRON_SECRET"
supabase functions deploy hype-tick --no-verify-jwt
supabase db push

echo "Done. hype-tick runs every minute via migration 0008_hype_tick_cron.sql"
