<script lang="ts">
	import {
		WILDCARD_COLLAB_VIDEO_SRC,
		WILDCARD_PITCH_LEAD,
		WILDCARD_PITCH_PILLARS,
		WILDCARD_PITCH_VISUALS
	} from './wildcard-pitch';
</script>

<div class="bridge-layout wildcard-pitch">
	<section class="dash-card wildcard-pitch-hero" aria-labelledby="wildcard-pitch-title">
		<p class="dash-eyebrow">60-second pitch</p>
		<h2 id="wildcard-pitch-title">Hype that leaves the screen</h2>
		<p class="wildcard-pitch-lead">{WILDCARD_PITCH_LEAD}</p>

		<ul class="wildcard-visuals">
			{#each WILDCARD_PITCH_VISUALS as visual (visual.id)}
				<li class="wildcard-visual">
					<figure class="wildcard-visual-figure">
						<img src={visual.imageSrc} alt={visual.imageAlt} loading="lazy" />
					</figure>
					<h3>{visual.title}</h3>
					<p class="dash-muted">{visual.caption}</p>
				</li>
			{/each}
		</ul>

		<ul class="wildcard-pillars">
			{#each WILDCARD_PITCH_PILLARS as pillar (pillar.id)}
				<li class="wildcard-pillar">
					<h3>{pillar.title}</h3>
					<p class="dash-muted">{pillar.summary}</p>
				</li>
			{/each}
		</ul>
	</section>

	<section class="dash-card bridge-collab" aria-labelledby="wildcard-collab-title">
		<h2 id="wildcard-collab-title">Proof of collaboration</h2>
		<p class="dash-muted bridge-collab-lead">Here is our Slack history since last week.</p>
		<video
			class="bridge-collab-video"
			controls
			playsinline
			preload="metadata"
			aria-label="Slack history since last week"
			src={WILDCARD_COLLAB_VIDEO_SRC}
		>
			<track kind="captions" srclang="en" label="Captions" />
			Your browser cannot play this Slack history recording.
		</video>
	</section>
</div>
