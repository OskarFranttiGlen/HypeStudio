<script lang="ts">
	const features = [
		{
			icon: '🐾',
			title: 'Hype Pet',
			body: 'An 8-bit retro companion sprite on your overlay that reacts instantly to chat sentiment and volume.'
		},
		{
			icon: '⚡',
			title: 'Weighted Hype Engine',
			body: 'Not just raw velocity. Mods, subs, and long-time chatters carry the weight that actually matters.'
		},
		{
			icon: '🧠',
			title: 'AI Sentiment',
			body: 'Gemini 2.5 Flash Lite explains why chat is reacting — "clutch play in Round 5" — during hype spikes.'
		},
		{
			icon: '🎬',
			title: 'Clip Timestamps',
			body: 'Post-stream analytics pinpoints exactly when your stream was most clippable. No more VOD scrubbing.'
		}
	];
</script>

<section class="features" aria-label="Features">
	{#each features as feature (feature.title)}
		<article class="feature-card">
			<div class="feature-icon" aria-hidden="true">{feature.icon}</div>
			<h3>{feature.title}</h3>
			<p>{feature.body}</p>
		</article>
	{/each}
</section>
