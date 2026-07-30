<script lang="ts">
	interface Props {
		overlayUrl: string;
	}

	let { overlayUrl }: Props = $props();

	let copied = $state(false);
	let resetTimer: ReturnType<typeof setTimeout> | undefined;

	async function copyUrl(): Promise<void> {
		await navigator.clipboard.writeText(overlayUrl);
		copied = true;
		clearTimeout(resetTimer);
		resetTimer = setTimeout(() => {
			copied = false;
		}, 2000);
	}
</script>

<section class="dash-card">
	<h2>OBS overlay URL</h2>
	<p class="dash-muted">Add as browser source in OBS — transparent background.</p>
	<div class="overlay-row">
		<input type="text" readonly value={overlayUrl} aria-label="Overlay URL" />
		<button type="button" onclick={copyUrl}>{copied ? 'Copied' : 'Copy'}</button>
	</div>
</section>
