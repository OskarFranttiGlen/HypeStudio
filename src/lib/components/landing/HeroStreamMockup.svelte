<script lang="ts">
	import HeroStreamChat from './HeroStreamChat.svelte';
	import HeroStreamPet from './HeroStreamPet.svelte';
	import { LANDING_STREAM_VIDEO_SRC } from './hero-stream-chat';
</script>

<figure class="stream-mockup" aria-label="Example KICK stream with Hype pet overlay">
	<div class="stream-frame">
		<div class="stream-scene">
			<div class="stream-scene-bg" aria-hidden="true"></div>
			<video
				class="stream-video"
				autoplay
				muted
				loop
				playsinline
				preload="metadata"
				aria-hidden="true"
			>
				<source src={LANDING_STREAM_VIDEO_SRC} type="video/mp4" />
			</video>
			<div class="stream-scene-overlay" aria-hidden="true"></div>
			<div class="stream-hud">
				<span class="live-pill">LIVE</span>
				<span class="viewer-count">12.4K</span>
				<span class="stream-title">Ranked grind — Hype Studio demo</span>
			</div>
			<HeroStreamPet />
		</div>
		<HeroStreamChat />
	</div>
	<figcaption class="stream-caption">OBS overlay preview · pet reacts to chat hype</figcaption>
</figure>
