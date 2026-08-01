<script lang="ts">
	import { Hand, Moon, Spade, Sparkles } from '@lucide/svelte';
	import type { HypeState } from './studio-config';

	interface Props {
		state: HypeState;
		size?: number;
		class?: string;
	}

	let { state, size = 18, class: className = 'hype-icon' }: Props = $props();

	const icons = {
		idle: Moon,
		active: Hand,
		hyped: Sparkles,
		feral: Spade
	} as const;

	const Icon = $derived(icons[state]);
</script>

<Icon class={className} {size} strokeWidth={2.25} aria-hidden="true" />
