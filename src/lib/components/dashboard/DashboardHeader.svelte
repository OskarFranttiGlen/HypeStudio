<script lang="ts">
	import { Clapperboard, Eye, Play, Square } from '@lucide/svelte';
	import { invalidate } from '$app/navigation';
	import { resetDashboardShellCache } from '$lib/dashboard/shell-cache';
	import { page } from '$app/state';
	import logo from '$lib/assets/logo.svg';
	import DashboardWebhookBadge from './DashboardWebhookBadge.svelte';

	type SessionStatus = 'bypass' | 'live' | 'offline';

	interface Props {
		live: boolean;
		messages?: string | null;
		sessionStatus?: SessionStatus;
		clipsReady?: number | null;
		webhookConnected?: boolean | null;
	}

	let {
		live,
		messages = null,
		sessionStatus = 'offline',
		clipsReady = null,
		webhookConnected = null
	}: Props = $props();

	const statusMeta = $derived(
		sessionStatus === 'bypass'
			? { label: 'Bypass', title: 'Auth bypass enabled' }
			: sessionStatus === 'live'
				? { label: 'Connected', title: 'Live data connected' }
				: { label: 'Offline', title: 'Session not started' }
	);

	const onStudio = $derived(page.url.pathname === '/dashboard/studio');

	let busy = $state(false);

	async function toggleSession(): Promise<void> {
		busy = true;
		const path = live ? '/api/sessions/end' : '/api/sessions/start';
		const response = await fetch(path, { method: 'POST' });
		busy = false;
		if (!response.ok) return;
		resetDashboardShellCache();
		await Promise.all([invalidate('dashboard:shell'), invalidate('dashboard:metrics')]);
	}
</script>

<header class="dash-header">
	<a class="dash-brand" href="/" aria-label="Hype Studio home">
		<img src={logo} alt="Hype Studio" width="2400" height="1309" />
	</a>
	<div class="dash-nav">
		{#if onStudio && clipsReady !== null}
			<span class="dash-clips" aria-label="{clipsReady} clips ready">
				<Clapperboard size={14} strokeWidth={2.25} aria-hidden="true" />
				<strong>{clipsReady}</strong>
				<span class="dash-clips-label">clips ready</span>
			</span>
		{/if}
		{#if live && messages}
			<span class="dash-viewers" aria-label="{messages} chat messages">
				<Eye size={14} strokeWidth={2.25} aria-hidden="true" />
				<strong>{messages}</strong>
				<span class="dash-viewers-label">messages</span>
			</span>
		{/if}
		{#if live}
			<span class="dash-badge"><span class="live-dot" aria-hidden="true"></span>Live</span>
		{/if}
		{#if webhookConnected !== null}
			<DashboardWebhookBadge connected={webhookConnected} />
		{/if}
		<span
			class="dash-status dash-status--{sessionStatus}"
			title={statusMeta.title}
			aria-label="Session status: {statusMeta.title}"
		>
			{statusMeta.label}
		</span>
		<button
			type="button"
			class="dash-session-btn"
			class:dash-session-btn--live={live}
			disabled={busy}
			onclick={toggleSession}
			aria-label={live ? 'End session' : 'Start session'}
		>
			{#if live}
				<Square size={12} strokeWidth={2.5} aria-hidden="true" />
				End
			{:else}
				<Play size={12} strokeWidth={2.5} aria-hidden="true" />
				Start
			{/if}
		</button>
	</div>
</header>
