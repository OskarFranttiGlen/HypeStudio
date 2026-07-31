<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { webhookProfileHint } from '$lib/kick/webhook-setup';

	interface Props {
		kickConnected?: boolean;
		supabaseConnected?: boolean;
		webhookConnected?: boolean;
	}

	let {
		kickConnected = false,
		supabaseConnected = true,
		webhookConnected = false
	}: Props = $props();

	let busy = $state(false);
	let message = $state('');

	async function connectWebhooks(): Promise<void> {
		busy = true;
		message = '';
		const response = await fetch('/api/webhooks/subscribe', { method: 'POST' });
		busy = false;
		const payload = (await response.json().catch(() => null)) as {
			ok?: boolean;
			needsSignIn?: boolean;
		} | null;

		if (response.ok && payload?.ok) {
			message = 'Webhooks connected.';
			await invalidate('dashboard:shell');
			return;
		}

		if (payload?.needsSignIn) {
			message = 'Sign out and sign in with Kick to grant events:subscribe.';
			return;
		}

		message = 'Webhook subscribe failed — confirm Kick portal URL, then retry.';
	}
</script>

<section class="dash-card" id="webhooks">
	<h2>Connections</h2>
	<div class="setting-row">
		<div>
			<strong>KICK</strong>
			<p class="dash-muted">
				{kickConnected ? 'Connected · OAuth active' : 'Not connected · Link your channel'}
			</p>
		</div>
		<button type="button" class="ghost-btn" disabled title="Disconnect not available in this build">
			Disconnect
		</button>
	</div>
	<div class="setting-row">
		<div>
			<strong>Kick webhooks</strong>
			<p class="dash-muted">{webhookProfileHint(webhookConnected)}</p>
		</div>
		<button
			type="button"
			class="ghost-btn"
			disabled={busy || webhookConnected || !kickConnected}
			onclick={connectWebhooks}
		>
			{webhookConnected ? 'Connected' : busy ? 'Connecting…' : 'Connect webhooks'}
		</button>
	</div>
	<div class="setting-row">
		<div>
			<strong>Supabase Auth</strong>
			<p class="dash-muted">
				{supabaseConnected ? 'Connected · Session valid' : 'Dev bypass · No real session'}
			</p>
		</div>
		<button type="button" class="ghost-btn" disabled title="Disconnect not available in this build">
			Disconnect
		</button>
	</div>
	{#if message}
		<p class="dash-muted" style="color: #ff7b7b">{message}</p>
	{/if}
</section>
