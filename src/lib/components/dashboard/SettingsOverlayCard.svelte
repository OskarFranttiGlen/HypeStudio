<script lang="ts">
	import { Check, Copy } from '@lucide/svelte';
	import RangeControl from './RangeControl.svelte';
	import { dashboardMock } from './mock-data';
	import { flashSaved, studio } from './studio-store.svelte';

	interface Props {
		overlayUrl?: string | null;
	}

	let { overlayUrl = dashboardMock.overlayUrl }: Props = $props();
	let copied = $state(false);
	let resetTimer: ReturnType<typeof setTimeout> | undefined;

	function patchOverlay<K extends keyof typeof studio.config.overlay>(
		key: K,
		value: (typeof studio.config.overlay)[K]
	): void {
		studio.config = {
			...studio.config,
			overlay: { ...studio.config.overlay, [key]: value }
		};
	}

	function onCornerChange(event: Event): void {
		const value = (event.currentTarget as HTMLSelectElement)
			.value as typeof studio.config.overlay.corner;
		patchOverlay('corner', value);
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
	<p class="dash-muted">Add as a browser source in OBS to activate the pet on stream.</p>
	{#if overlayUrl}
		<div class="overlay-row">
			<input type="text" readonly value={overlayUrl} aria-label="Overlay URL" />
			<button type="button" onclick={copyOverlayUrl} aria-label="Copy overlay URL">
				{#if copied}
					<Check size={14} strokeWidth={2.5} aria-hidden="true" />
					Copied
				{:else}
					<Copy size={14} strokeWidth={2.5} aria-hidden="true" />
					Copy
				{/if}
			</button>
		</div>
	{:else}
		<p class="dash-muted">Overlay URL appears here once your channel is linked.</p>
	{/if}
</section>

<section class="dash-card">
	<h2>Overlay placement</h2>
	<p class="dash-muted">Drag to size the pet on your OBS browser source.</p>
	<div class="field">
		<label for="overlay-corner">Corner</label>
		<select id="overlay-corner" value={studio.config.overlay.corner} onchange={onCornerChange}>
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
		format={(value) => `${value}%`}
		onchange={(value) => patchOverlay('scale', value)}
	/>
	<RangeControl
		id="overlay-opacity"
		label="Pet opacity"
		value={studio.config.overlay.opacity}
		min={10}
		max={100}
		step={5}
		format={(value) => `${value}%`}
		onchange={(value) => patchOverlay('opacity', value)}
	/>
	<div class="dash-actions">
		<button type="button" class="primary" onclick={() => flashSaved()}>Saved</button>
	</div>
</section>
