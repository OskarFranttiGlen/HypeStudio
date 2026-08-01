<script lang="ts">
	interface Props {
		bridgeOnline: boolean;
		connectedCount: number;
		deviceCount: number;
		lastSignal: string | null;
		onSimulateFeral: () => void;
		onSimulateHyped: () => void;
	}

	let {
		bridgeOnline,
		connectedCount,
		deviceCount,
		lastSignal,
		onSimulateFeral,
		onSimulateHyped
	}: Props = $props();
</script>

<section class="dash-card bridge-status" aria-labelledby="bridge-status-title">
	<div class="bridge-status-top">
		<div>
			<p class="dash-eyebrow">Interactive mock · no hardware I/O</p>
			<h2 id="bridge-status-title">Hype Bridge demo</h2>
			<p class="dash-muted">
				Explore how pet hype could control streamer-room devices and opted-in viewer lights.
			</p>
		</div>
		<span class="dash-status" class:dash-status--live={bridgeOnline}>
			{bridgeOnline ? 'Demo signal sent' : 'Demo idle'}
		</span>
	</div>
	<p class="bridge-demo-note">
		<strong>Demo only.</strong> Nothing here connects to real hardware or viewer accounts.
	</p>
	<p class="bridge-link-count">
		<strong>{connectedCount}</strong>
		<span class="dash-muted"> of {deviceCount} demo devices connected</span>
	</p>
	<ol class="bridge-steps" aria-label="Demo setup steps">
		<li><strong>1. Connect a demo device</strong><span>Choose a room target below.</span></li>
		<li><strong>2. Check triggers</strong><span>Enable scenes you want to preview.</span></li>
		<li><strong>3. Send a test</strong><span>Run a simulated hype event.</span></li>
	</ol>
	<div class="dash-actions">
		<button type="button" class="ghost-btn primary" onclick={onSimulateFeral}>
			Simulate wildcard flash
		</button>
		<button type="button" class="ghost-btn" onclick={onSimulateHyped}>Simulate hyped pulse</button>
	</div>
	{#if lastSignal}
		<p class="bridge-signal"><strong>Last demo event:</strong> {lastSignal}</p>
	{/if}
</section>
