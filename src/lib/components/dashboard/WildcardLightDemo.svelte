<script lang="ts">
	import { browser } from '$app/environment';
	import OverlayPet from '$lib/components/overlay/OverlayPet.svelte';
	import { onDestroy } from 'svelte';
	import {
		hypeStateForVideoTime,
		WILDCARD_DEMO_VIDEO_SRC,
		type WildcardLightCue
	} from './wildcard-light-cues';
	import type { HypeState } from './studio-config';
	import { studio } from './studio-store.svelte';

	interface Props {
		src?: string;
		cues?: readonly WildcardLightCue[];
	}

	let { src = WILDCARD_DEMO_VIDEO_SRC, cues }: Props = $props();

	let videoEl = $state<HTMLVideoElement | null>(null);
	let petState = $state<HypeState>('idle');
	let rafId = 0;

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
	const hypeScore = $derived(petState === 'feral' ? studio.config.levels.feral.minScore : 0);

	function syncFromVideo(): void {
		if (!videoEl) return;
		petState = hypeStateForVideoTime(videoEl.currentTime, cues);
	}

	function clearTicks(): void {
		if (!browser || rafId === 0) return;
		cancelAnimationFrame(rafId);
		rafId = 0;
	}

	function tick(): void {
		syncFromVideo();
		if (browser && videoEl && !videoEl.paused && !videoEl.ended) {
			rafId = requestAnimationFrame(tick);
		}
	}

	function startTicks(): void {
		if (!browser) return;
		clearTicks();
		rafId = requestAnimationFrame(tick);
	}

	function stopTicks(): void {
		clearTicks();
		syncFromVideo();
	}

	onDestroy(clearTicks);
</script>

<section class="dash-card wildcard-demo" aria-label="Lights and pet demo">
	<div class="wildcard-demo-stage">
		<video
			bind:this={videoEl}
			class="wildcard-demo-video"
			controls
			playsinline
			preload="metadata"
			aria-label="Streamer reacting to smart lights"
			{src}
			onplay={startTicks}
			onpause={stopTicks}
			onended={stopTicks}
			onseeked={syncFromVideo}
			onloadeddata={syncFromVideo}
		>
			<track kind="captions" srclang="en" label="Captions" />
			Your browser cannot play this demo clip.
		</video>
		<div class="wildcard-demo-pet">
			<OverlayPet
				state={petState}
				{pets}
				pos="tr"
				scale={1.15}
				opacity={1}
				showHypeBar={studio.config.overlay.hypeBar}
				{hypeScore}
				hypeThresholds={thresholds}
			/>
		</div>
	</div>
</section>
