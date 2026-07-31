<script lang="ts">
	interface Props {
		reason: string;
	}

	let { reason }: Props = $props();
</script>

<p class="state-chip" aria-label="Why this state: {reason}">
	<span class="state-chip__label">?</span>
	<span class="state-chip__text">{reason}</span>
</p>

<style>
	.state-chip {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: calc(4px * var(--overlay-scale, 1));
		margin: calc(2px * var(--overlay-scale, 1)) 0 0;
		padding: calc(2px * var(--overlay-scale, 1)) calc(6px * var(--overlay-scale, 1));
		width: 100%;
		font-family: Silkscreen, monospace;
		font-size: calc(9px * var(--overlay-scale, 1));
		line-height: 1.2;
		color: #c9d1d9;
		background: #161b22;
		border: calc(2px * var(--overlay-scale, 1)) solid #30363d;
		box-shadow: 0 calc(2px * var(--overlay-scale, 1)) 0 #010409;
		text-transform: lowercase;
	}
	.state-chip__label {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: calc(12px * var(--overlay-scale, 1));
		height: calc(12px * var(--overlay-scale, 1));
		font-family: 'Press Start 2P', monospace;
		font-size: calc(6px * var(--overlay-scale, 1));
		color: #53fc18;
		background: #0d1117;
		border: calc(1px * var(--overlay-scale, 1)) solid #30363d;
	}
	.state-chip__text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
