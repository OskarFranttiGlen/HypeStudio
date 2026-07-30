<script lang="ts">
	import { Check, Copy, ExternalLink } from '@lucide/svelte';
	import { env } from '$env/dynamic/public';
	import { buildOverlayUrl } from '$lib/overlay/params';
	import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';
	import RangeControl from './RangeControl.svelte';
	import { flashSaved, studio } from './studio-store.svelte';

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

	function patchOverlay<K extends keyof typeof studio.config.overlay>(
		key: K,
		value: (typeof studio.config.overlay)[K]
	): void {
		studio.config = { ...studio.config, overlay: { ...studio.config.overlay, [key]: value } };
	}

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

<section class="dash-card">
	<h2>Overlay placement</h2>
	<p class="dash-muted">Corner, size, and opacity for OBS.</p>
	<div class="field">
		<label for="overlay-corner">Corner</label>
		<select
			id="overlay-corner"
			value={studio.config.overlay.corner}
			onchange={(e) =>
				patchOverlay(
					'corner',
					(e.currentTarget as HTMLSelectElement).value as typeof studio.config.overlay.corner
				)}
		>
			<option value="bottom-left">Bottom left</option>
			<option value="bottom-right">Bottom right</option>
			<option value="top-left">Top left</option>
			<option value="top-right">Top right</option>
		</select>
	</div>
	<RangeControl
		id="overlay-scale"
		label="Pet size"
		value={studio.config.overlay.scale}
		min={50}
		max={150}
		step={5}
		format={(v) => `${v}%`}
		onchange={(v) => patchOverlay('scale', v)}
	/>
	<RangeControl
		id="overlay-opacity"
		label="Pet opacity"
		value={studio.config.overlay.opacity}
		min={10}
		max={100}
		step={5}
		format={(v) => `${v}%`}
		onchange={(v) => patchOverlay('opacity', v)}
	/>
	<div class="dash-actions">
		<button type="button" class="primary" onclick={() => void flashSaved()}>Save</button>
	</div>
</section>
