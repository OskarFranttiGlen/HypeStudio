<script lang="ts">
	import type { FutureEnhancementMockId } from './future-enhancements';

	interface Props {
		kind: FutureEnhancementMockId;
		label: string;
	}

	let { kind, label }: Props = $props();
</script>

<div class={`fe-mock fe-mock--${kind}`} role="img" aria-label="{label} concept mock">
	{#if kind === 'interactive'}
		<div class="fe-mock-pet" aria-hidden="true"></div>
		<div class="fe-mock-chips" aria-hidden="true">
			<span>Kick</span><span>Sub</span><span>Gift</span><span>Raid</span>
		</div>
	{:else if kind === 'states'}
		<div class="fe-mock-states" aria-hidden="true">
			<span data-tone="idle">Idle</span>
			<span data-tone="active">Active</span>
			<span data-tone="hyped">Hyped</span>
			<span data-tone="feral">Feral</span>
			<span data-tone="extra">+more</span>
		</div>
	{:else if kind === 'upload'}
		<div class="fe-mock-split" aria-hidden="true">
			<div class="fe-mock-panel"><strong>Upload</strong><span>Custom art</span></div>
			<div class="fe-mock-panel fe-mock-panel--glow">
				<strong>Premade</strong><span>Lv 1 → 3</span>
			</div>
		</div>
	{:else if kind === 'avatars-meters'}
		<div class="fe-mock-split" aria-hidden="true">
			<div class="fe-mock-panel">
				<div class="fe-mock-pet fe-mock-pet--sm"></div>
				<span>Avatar</span>
			</div>
			<div class="fe-mock-panel">
				<div class="fe-mock-meter"><i></i></div>
				<span>Meter</span>
			</div>
		</div>
	{:else if kind === 'battles'}
		<div class="fe-mock-battle" aria-hidden="true">
			<div class="fe-mock-fighter">
				<div class="fe-mock-pet fe-mock-pet--sm"></div>
				<div class="fe-mock-meter"><i style="width:72%"></i></div>
			</div>
			<strong>VS</strong>
			<div class="fe-mock-fighter">
				<div class="fe-mock-pet fe-mock-pet--sm fe-mock-pet--alt"></div>
				<div class="fe-mock-meter"><i style="width:48%"></i></div>
			</div>
		</div>
	{:else if kind === 'custom'}
		<div class="fe-mock-sliders" aria-hidden="true">
			<div><span>Threshold</span><b></b></div>
			<div><span>Look</span><b style="width:62%"></b></div>
			<div><span>Triggers</span><b style="width:80%"></b></div>
		</div>
	{/if}
</div>
