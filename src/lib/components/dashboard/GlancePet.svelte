<script lang="ts">
	import { EyeOff } from '@lucide/svelte';
	import OverlayHypeBar from '$lib/components/overlay/OverlayHypeBar.svelte';
	import {
		detectRewardUnlock,
		isExclusiveDropLive,
		petStateForExclusiveDrop
	} from './hype-reward-drop';
	import { petSrcFor, resolvePetState, type HypeState } from './studio-config';
	import { studio } from './studio-store.svelte';

	let revealed = $state(false);
	let dropPulse = $state(0);
	let prevState = $state<HypeState | null>(null);

	const liveState = $derived(
		studio.liveHypeState && !studio.previewScrub
			? studio.liveHypeState
			: resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels)
	);
	const displayState = $derived(petStateForExclusiveDrop(liveState));
	const dropLive = $derived(isExclusiveDropLive(liveState));
	const level = $derived(studio.config.levels[displayState]);
	const petSrc = $derived(petSrcFor(level.pet));
	const showHypeBar = $derived(studio.config.overlay.hypeBar);
	const thresholds = $derived({
		t1: studio.config.levels.active.minScore,
		t2: studio.config.levels.hyped.minScore,
		t3: studio.config.levels.feral.minScore
	});

	$effect(() => {
		const next = liveState;
		const previous = prevState;
		if (previous !== null && detectRewardUnlock(previous, next)) {
			dropPulse += 1;
			revealed = true;
		}
		prevState = next;
	});
</script>

<div
	class={`glance-pet${showHypeBar && revealed ? ' glance-pet--bar' : ''}${revealed ? ' glance-pet--revealed' : ' glance-pet--mystery'}${dropLive ? ' glance-pet--drop-live' : ''}`}
	data-state={displayState}
	data-drop-live={dropLive ? 'true' : 'false'}
	aria-label={revealed
		? dropLive
			? `Overlay pet ${level.label} exclusive drop`
			: `Overlay pet ${level.label}`
		: 'Who’s that pet?'}
>
	{#if revealed}
		<button
			type="button"
			class="glance-pet-hide"
			aria-label="Hide pet"
			onclick={() => (revealed = false)}
		>
			<EyeOff size={14} strokeWidth={2.25} aria-hidden="true" />
		</button>
		<p class="glance-pet-name">{studio.config.petName}</p>
		<div
			class={`glance-pet-stage glance-pet-stage--pop${dropLive ? ' glance-pet-stage--drop' : ''}`}
			style:--overlay-scale={1}
		>
			{#key `${displayState}-${dropPulse}`}
				<img class="glance-pet-img" src={petSrc} alt="{level.label} pet animation" />
			{/key}
			{#if showHypeBar}
				<OverlayHypeBar state={displayState} score={studio.sessionScore} {thresholds} />
			{/if}
		</div>
	{:else}
		<p class="glance-pet-name glance-pet-name--mystery">???</p>
		<button
			type="button"
			class="glance-pet-mystery"
			aria-label="Reveal pet"
			onclick={() => (revealed = true)}
		>
			<span aria-hidden="true">?</span>
		</button>
	{/if}
</div>
