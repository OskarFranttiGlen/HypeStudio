<script lang="ts">
	import { Check, Copy, ExternalLink } from '@lucide/svelte';
	import { env } from '$env/dynamic/public';
	import { buildOverlayUrl } from '$lib/overlay/params';
	import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';
	import { studio } from './studio-store.svelte';
	import SettingsObsChecklistCard from './SettingsObsChecklistCard.svelte';
	import SettingsObsPanelsCard from './SettingsObsPanelsCard.svelte';
	import SettingsPlacementCard from './SettingsPlacementCard.svelte';

	interface Props {
		overlayUserId?: string | null;
	}

	let { overlayUserId = DEV_OVERLAY_USER_ID }: Props = $props();
	let copied = $state(false);
	let resetTimer: ReturnType<typeof setTimeout> | undefined;

	const origin = $derived(
		env.PUBLIC_APP_URL?.replace(/\/$/, '') ||
			(typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173')
	);
	const overlayUrl = $derived(
		overlayUserId ? buildOverlayUrl(origin, overlayUserId, studio.config.overlay) : null
	);

	async function copyOverlayUrl(): Promise<void> {
		if (!overlayUrl) return;
		await navigator.clipboard.writeText(overlayUrl);
		copied = true;
		clearTimeout(resetTimer);
		resetTimer = setTimeout(() => (copied = false), 2000);
	}
</script>

<section class="dash-card">
	<h2>OBS overlay URL</h2>
	<p class="dash-muted">Stable OBS link for your account — reuse every stream.</p>
	{#if overlayUrl}
		<div class="overlay-row">
			<input type="text" readonly value={overlayUrl} aria-label="Overlay URL" />
			<button type="button" onclick={copyOverlayUrl} aria-label="Copy overlay URL">
				{#if copied}<Check size={14} strokeWidth={2.5} aria-hidden="true" /> Copied
				{:else}<Copy size={14} strokeWidth={2.5} aria-hidden="true" /> Copy{/if}
			</button>
			<a class="clip-vod-btn" href={overlayUrl} target="_blank" rel="noreferrer">
				<ExternalLink size={13} strokeWidth={2.25} aria-hidden="true" /> Open
			</a>
		</div>
	{:else}
		<p class="dash-muted">Sign in to get your overlay URL.</p>
	{/if}
</section>

<SettingsObsChecklistCard urlCopied={copied} hasOverlayUrl={Boolean(overlayUrl)} />
<SettingsObsPanelsCard {overlayUserId} />
<SettingsPlacementCard />
