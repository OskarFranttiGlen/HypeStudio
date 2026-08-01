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
		<div class="fe-mock-chips" aria-hidden="true">
			<span>Kick</span><span>Sub</span><span>Gift</span><span>Raid</span><span>Drop</span>
		</div>
	{:else if kind === 'avatars-meters'}
		<div class="fe-mock-split fe-mock-split--duel" aria-hidden="true">
			<div class="fe-mock-panel fe-mock-panel--avatar">
				<span class="fe-mock-badge">Avatar</span>
				<div class="fe-mock-pip-ring">
					<img class="fe-mock-pip fe-mock-pip--live" src="/pets/hyped.webp" alt="" />
				</div>
				<strong>Pip</strong>
				<span class="fe-mock-chip-tone" data-tone="hyped">Hyped</span>
			</div>
			<span class="fe-mock-vs">VS</span>
			<div class="fe-mock-panel fe-mock-panel--meter">
				<span class="fe-mock-badge">Meter</span>
				<div class="fe-mock-meter-stack">
					<span class="fe-mock-meter-score">128</span>
					<div class="fe-mock-meter fe-mock-meter--segments">
						<em></em><em></em><em></em><em></em><em></em><em></em><em></em><em></em>
					</div>
					<div class="fe-mock-meter fe-mock-meter--pulse"><i></i></div>
				</div>
				<span class="fe-mock-chip-tone" data-tone="active">Live bar</span>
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
	{/if}
</div>
