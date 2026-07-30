<script lang="ts">
	import { Clapperboard, Eye, Play, Square } from '@lucide/svelte';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import logo from '$lib/assets/logo.svg';

	type SessionStatus = 'bypass' | 'live' | 'offline';

	interface Props {
		streamer: string;
		channel: string;
		live: boolean;
		viewers?: string | null;
		sessionStatus?: SessionStatus;
		clipsReady?: number | null;
	}

	let {
		streamer,
		channel,
		live,
		viewers = null,
		sessionStatus = 'offline',
		clipsReady = null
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
		await invalidateAll();
	}
</script>

<header class="dash-header">
	<div class="dash-brand-block">
		<a class="dash-brand" href="/" aria-label="Hype Studio home">
			<img src={logo} alt="Hype Studio" width="2400" height="1309" />
		</a>
		<div class="dash-brand-meta">
			<strong>{streamer}</strong>
			<span>@{channel}</span>
		</div>
	</div>
	<div class="dash-nav">
		{#if onStudio && clipsReady !== null}
			<span class="dash-clips" aria-label="{clipsReady} clips ready">
				<Clapperboard size={14} strokeWidth={2.25} aria-hidden="true" />
				<strong>{clipsReady}</strong>
				<span class="dash-clips-label">clips ready</span>
			</span>
		{/if}
		{#if live && viewers}
			<span class="dash-viewers" aria-label="Viewers {viewers}">
				<Eye size={14} strokeWidth={2.25} aria-hidden="true" />
				<strong>{viewers}</strong>
				<span class="dash-viewers-label">viewers</span>
			</span>
		{/if}
		{#if live}
			<span class="dash-badge"><span class="live-dot" aria-hidden="true"></span>Live</span>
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
