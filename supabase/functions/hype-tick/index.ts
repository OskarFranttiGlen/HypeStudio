import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Headers": "authorization, content-type, x-cron-secret"
};

/** Scheduled hype tick — forwards to app cron route with shared recompute logic. */
Deno.serve(async (request: Request) => {
	if (request.method === "OPTIONS") {
		return new Response("ok", { headers: corsHeaders });
	}

	if (request.method !== "POST") {
		return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
			status: 405,
			headers: { ...corsHeaders, "Content-Type": "application/json" }
		});
	}

	const appUrl = Deno.env.get("APP_URL") ?? Deno.env.get("PUBLIC_APP_URL");
	const cronSecret = Deno.env.get("CRON_SECRET");

	if (!appUrl || !cronSecret) {
		return new Response(JSON.stringify({ ok: false, error: "Missing APP_URL or CRON_SECRET" }), {
			status: 500,
			headers: { ...corsHeaders, "Content-Type": "application/json" }
		});
	}

	const forward = await fetch(`${appUrl.replace(/\/$/, "")}/api/cron/hype-tick`, {
		method: "POST",
		headers: { "x-cron-secret": cronSecret }
	});

	const payload = await forward.text();
	return new Response(payload, {
		status: forward.status,
		headers: { ...corsHeaders, "Content-Type": "application/json" }
	});
});
