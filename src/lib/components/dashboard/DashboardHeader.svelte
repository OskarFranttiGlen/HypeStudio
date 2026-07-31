<script lang="ts">
	import { Clapperboard, Eye } from '@lucide/svelte';
	import { page } from '$app/state';
	import logo from '$lib/assets/logo.svg';
	import DashboardWebhookBadge from './DashboardWebhookBadge.svelte';
	import DashboardSessionButton from './DashboardSessionButton.svelte';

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
		<DashboardSessionButton {live} />
	</div>
</header>
