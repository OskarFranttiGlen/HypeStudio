<script lang="ts">
	import RangeControl from './RangeControl.svelte';
	import { flashSaved, studio } from './studio-store.svelte';

	function patchOverlay<K extends keyof typeof studio.config.overlay>(
		key: K,
		value: (typeof studio.config.overlay)[K]
	): void {
		studio.config = { ...studio.config, overlay: { ...studio.config.overlay, [key]: value } };
	}
</script>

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
	<div class="setting-row">
		<span>8-bit hype bar</span>
		<button
			type="button"
			class="toggle"
			role="switch"
			aria-checked={studio.config.overlay.hypeBar}
			aria-label="8-bit hype bar"
			onclick={() => patchOverlay('hypeBar', !studio.config.overlay.hypeBar)}
		></button>
	</div>
	<p class="dash-muted">
		Save updates your existing OBS overlay within about 5 seconds—no URL change needed.
	</p>
	<div class="dash-actions">
		<button type="button" class="primary" onclick={() => void flashSaved()}>Save</button>
	</div>
</section>
