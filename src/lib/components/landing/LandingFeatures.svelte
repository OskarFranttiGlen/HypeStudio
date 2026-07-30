<script lang="ts">
	import { Brain, Clapperboard, PawPrint, Zap } from '@lucide/svelte';
	import type { Component } from 'svelte';

	interface Feature {
		icon: Component<{ size?: number; class?: string; 'stroke-width'?: number }>;
		title: string;
		body: string;
	}

	const features: Feature[] = [
		{
			icon: PawPrint,
			title: 'Living overlay pet',
			body: 'A character on your stream that reacts when chat gets loud — viewers see the energy, not just the chat scroll.'
		},
		{
			icon: Zap,
			title: 'Smart hype scoring',
			body: 'Mods, subs, and regulars move the meter more than spam. Real heat, not empty velocity.'
		},
		{
			icon: Brain,
			title: 'Instant vibe reads',
			body: 'When chat spikes, get a one-line read on why — so you know what to lean into mid-stream.'
		},
		{
			icon: Clapperboard,
			title: 'Clip-ready moments',
			body: 'After the stream, jump straight to the peaks. Skip the VOD scrub.'
		}
	];
</script>

<section class="features" aria-label="Features">
	{#each features as feature (feature.title)}
		<article class="feature-card">
			<div class="feature-icon" aria-hidden="true">
				<feature.icon class="hype-icon" size={28} stroke-width={2.25} />
			</div>
			<h3>{feature.title}</h3>
			<p>{feature.body}</p>
		</article>
	{/each}
</section>
