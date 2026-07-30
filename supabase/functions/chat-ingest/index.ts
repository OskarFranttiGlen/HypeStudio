import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Headers": "authorization, content-type, kick-event-type, kick-event-signature, kick-event-message-id, kick-event-message-timestamp, kick-event-version"
};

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

	const supabaseUrl = Deno.env.get("SUPABASE_URL");
	const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
	const appUrl = Deno.env.get("APP_URL") ?? Deno.env.get("PUBLIC_APP_URL");

	if (!supabaseUrl || !serviceRoleKey || !appUrl) {
		return new Response(JSON.stringify({ ok: false, error: "Missing function env" }), {
			status: 500,
			headers: { ...corsHeaders, "Content-Type": "application/json" }
		});
	}

	const rawBody = await request.text();
	const forward = await fetch(`${appUrl.replace(/\/$/, "")}/api/webhooks/kick`, {
		method: "POST",
		headers: request.headers,
		body: rawBody
	});

	const payload = await forward.text();
	return new Response(payload, {
		status: forward.status,
		headers: { ...corsHeaders, "Content-Type": "application/json" }
	});
});
