<script lang="ts">
	import {
		Clapperboard,
		Flame,
		Hand,
		Megaphone,
		MessageSquare,
		ScrollText,
		Sparkles,
		Target,
		Trophy,
		UserRound,
		HandMetal
	} from '@lucide/svelte';
	import type { SuggestedActionIconId } from './suggested-action';

	interface Props {
		id: SuggestedActionIconId;
		size?: number;
	}

	let { id, size = 14 }: Props = $props();

	const icons = {
		wave: HandMetal,
		megaphone: Megaphone,
		hand: Hand,
		scroll: ScrollText,
		messages: MessageSquare,
		user: UserRound,
		sparkles: Sparkles,
		target: Target,
		clapperboard: Clapperboard,
		trophy: Trophy,
		flame: Flame
	} as const;

	const Icon = $derived(icons[id]);
</script>

<Icon {size} strokeWidth={2.25} aria-hidden="true" />
