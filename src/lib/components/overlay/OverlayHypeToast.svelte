<script lang="ts">
	interface Props {
		text: string;
	}

	let { text }: Props = $props();
</script>

<div class="hype-toast" role="status" aria-live="polite">
	<span class="hype-toast__text">{text}</span>
</div>

<style>
	.hype-toast {
		position: absolute;
		left: 50%;
		bottom: calc(100% + calc(6px * var(--overlay-scale, 1)));
		transform: translateX(-50%);
		pointer-events: none;
		z-index: 2;
		animation: hype-toast-in 180ms steps(3, jump-none);
	}
	.hype-toast__text {
		display: inline-block;
		padding: calc(4px * var(--overlay-scale, 1)) calc(8px * var(--overlay-scale, 1));
		font-family: 'Press Start 2P', monospace;
		font-size: calc(7px * var(--overlay-scale, 1));
		line-height: 1.6;
		color: #0b0e0f;
		background: #53fc18;
		border: calc(2px * var(--overlay-scale, 1)) solid #010409;
		box-shadow:
			calc(2px * var(--overlay-scale, 1)) calc(2px * var(--overlay-scale, 1)) 0 #010409,
			0 0 calc(10px * var(--overlay-scale, 1)) rgb(83 252 24 / 45%);
		text-shadow: none;
		white-space: nowrap;
	}
	@keyframes hype-toast-in {
		from {
			opacity: 0;
			transform: translateX(-50%) translateY(calc(4px * var(--overlay-scale, 1)));
		}
		to {
			opacity: 1;
			transform: translateX(-50%) translateY(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hype-toast {
			animation: none;
		}
	}
</style>
