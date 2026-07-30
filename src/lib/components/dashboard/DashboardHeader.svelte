<script lang="ts">
	import logo from '$lib/assets/logo.svg';

	interface Props {
		streamer: string;
		channel: string;
		live: boolean;
	}

	let { streamer, channel, live }: Props = $props();
</script>

<header class="dash-header">
	<a class="dash-brand" href="/">
		<img src={logo} alt="Hype Studio" width="2400" height="1309" />
	</a>
	<div class="dash-nav">
		{#if live}
			<span class="dash-badge"><span class="live-dot" aria-hidden="true"></span>Live</span>
		{/if}
		<div class="dash-brand-meta">
			<strong>{streamer}</strong>
			<span>@{channel}</span>
		</div>
	</div>
</header>
