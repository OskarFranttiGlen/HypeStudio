<script lang="ts">
	import { flashSaved, studio } from './studio-store.svelte';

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

	function onScaleInput(event: Event): void {
		patchOverlay('scale', Number((event.currentTarget as HTMLInputElement).value));
	}

	function onOpacityInput(event: Event): void {
		patchOverlay('opacity', Number((event.currentTarget as HTMLInputElement).value));
	}
</script>

<section class="dash-card">
	<h2>Overlay placement</h2>
	<div class="field">
		<label for="overlay-corner">Corner</label>
		<select id="overlay-corner" value={studio.config.overlay.corner} onchange={onCornerChange}>
			<option value="bottom-left">Bottom left</option>
			<option value="bottom-right">Bottom right</option>
			<option value="top-left">Top left</option>
			<option value="top-right">Top right</option>
		</select>
	</div>
	<div class="field">
		<label for="overlay-scale">Scale (%)</label>
		<input
			id="overlay-scale"
			type="number"
			min="50"
			max="150"
			value={studio.config.overlay.scale}
			oninput={onScaleInput}
		/>
	</div>
	<div class="field">
		<label for="overlay-opacity">Opacity (%)</label>
		<input
			id="overlay-opacity"
			type="number"
			min="10"
			max="100"
			value={studio.config.overlay.opacity}
			oninput={onOpacityInput}
		/>
	</div>
	<div class="dash-actions">
		<button type="button" class="primary" onclick={() => flashSaved()}>Save</button>
	</div>
</section>
