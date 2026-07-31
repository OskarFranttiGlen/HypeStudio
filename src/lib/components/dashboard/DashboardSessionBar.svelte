<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { resetDashboardShellCache } from '$lib/dashboard/shell-cache';
	import { dashboardMock } from './mock-data';

	interface Props {
		channelSlug: string | null;
		overlayUrl?: string | null;
		activeSession: {
			id: string;
			overlay_session_id: string;
			started_at: string;
		} | null;
		hypeState: { state: string; score: number } | null;
		provisionError: string | null;
	}

	let {
		channelSlug,
		overlayUrl = dashboardMock.overlayUrl,
		activeSession,
		hypeState,
		provisionError
	}: Props = $props();
	let busy = $state(false);
	let message = $state('');

	async function callSessionApi(path: '/api/sessions/start' | '/api/sessions/end'): Promise<void> {
		busy = true;
		message = '';
		const response = await fetch(path, { method: 'POST' });
		busy = false;
		if (!response.ok) {
			message = `Session API failed (${response.status})`;
			return;
		}
		resetDashboardShellCache();
		await Promise.all([invalidate('dashboard:shell'), invalidate('dashboard:metrics')]);
	}
</script>

{#if provisionError}
	<p class="dash-banner dash-banner-error">{provisionError}</p>
{/if}

<section class="dash-card session-bar">
	<h2>Live session</h2>
	<p class="dash-muted">
		Channel: <strong>{channelSlug ?? 'Not linked yet'}</strong>
		{#if activeSession}
			· Session active since {new Date(activeSession.started_at).toLocaleString()}
		{:else}
			· No active session — start one before chat ingest
		{/if}
	</p>
	{#if hypeState}
		<p class="dash-muted">
			Current hype: <strong>{hypeState.state}</strong> ({Math.round(hypeState.score)})
		</p>
	{/if}
	<p class="dash-muted overlay-note">
		Overlay URL lives in <a href="/dashboard/settings">Settings → Overlay</a>
		{#if overlayUrl}
			— <code>{overlayUrl}</code>
		{/if}
	</p>
	<div class="dash-actions">
		<button
			type="button"
			class="primary"
			disabled={busy}
			onclick={() => callSessionApi('/api/sessions/start')}
		>
			Start session
		</button>
		<button
			type="button"
			class="ghost-btn"
			disabled={busy || !activeSession}
			onclick={() => callSessionApi('/api/sessions/end')}
		>
			End session
		</button>
	</div>
	{#if message}
		<p class="dash-muted" style="color: #ff7b7b">{message}</p>
	{/if}
</section>
