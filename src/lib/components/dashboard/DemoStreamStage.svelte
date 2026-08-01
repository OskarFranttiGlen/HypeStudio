<script lang="ts">
	import OverlayPet from '$lib/components/overlay/OverlayPet.svelte';
	import { isExclusiveDropLive, petStateForExclusiveDrop } from './hype-reward-drop';
	import type { HypeState } from './studio-config';
	import { studio } from './studio-store.svelte';

	interface Props {
		state: HypeState;
		score: number;
	}

	let { state, score }: Props = $props();

	const pets = $derived({
		idle: studio.config.levels.idle.pet,
		active: studio.config.levels.active.pet,
		hyped: studio.config.levels.hyped.pet,
		feral: studio.config.levels.feral.pet
	});
	const thresholds = $derived({
		t1: studio.config.levels.active.minScore,
		t2: studio.config.levels.hyped.minScore,
		t3: studio.config.levels.feral.minScore
	});
	const dropLive = $derived(isExclusiveDropLive(state));
	const petState = $derived(petStateForExclusiveDrop(state));
	const level = $derived(studio.config.levels[petState]);
</script>

<section class="demo-stage" aria-label="Mock stream stage">
	<div class="demo-stage-frame">
		<div class="demo-stage-bg" aria-hidden="true">
			<span class="demo-stage-live demo-stage-live--demo">DEMO</span>
			<span class="demo-stage-title">{studio.config.petName} · {level.label}</span>
			<span class="demo-stage-viewers">Scripted chat · not Kick</span>
		</div>
		<div class={`demo-stage-pet${dropLive ? ' demo-stage-pet--drop-live' : ''}`}>
			{#key petState}
				<OverlayPet
					state={petState}
					{pets}
					pos="br"
					scale={0.72}
					opacity={1}
					showHypeBar={studio.config.overlay.hypeBar}
					hypeScore={score}
					hypeThresholds={thresholds}
				/>
			{/key}
		</div>
	</div>
</section>
