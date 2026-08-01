<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import DemoStreamChat from './DemoStreamChat.svelte';
	import DemoStreamControls from './DemoStreamControls.svelte';
	import DemoStreamStage from './DemoStreamStage.svelte';
	import { demoChatFlowIntervalMs, flowedChatLines } from './demo-chat-flow';
	import { demoChatForState } from './demo-stream-mock';
	import {
		startScoreWobble,
		wobbleBandForState,
		type ScoreWobbleHandle
	} from './preview-score-for-state';
	import type { HypeState } from './studio-config';
	import { beginPreviewScrub, setSessionScore, studio } from './studio-store.svelte';

	let selected = $state<HypeState>('idle');
	let visibleCount = $state(1);
	let chatTimer: ReturnType<typeof setInterval> | null = null;
	let wobble: ScoreWobbleHandle | null = null;

	const score = $derived(studio.sessionScore);
	const source = $derived(demoChatForState(selected));
	const messages = $derived(flowedChatLines(source, visibleCount));

	function clearChatTimer(): void {
		if (chatTimer) {
			clearInterval(chatTimer);
			chatTimer = null;
		}
	}

	function stopWobble(): void {
		wobble?.stop();
		wobble = null;
	}

	function startFlow(state: HypeState): void {
		clearChatTimer();
		stopWobble();
		selected = state;
		beginPreviewScrub();
		const lines = demoChatForState(state);
		visibleCount = Math.min(1, lines.length);
		wobble = startScoreWobble(wobbleBandForState(state, studio.config.levels), (next) => {
			setSessionScore(next);
		});
		if (lines.length <= 1) return;
		const intervalMs = demoChatFlowIntervalMs(lines.length);
		chatTimer = setInterval(() => {
			visibleCount += 1;
			if (visibleCount >= lines.length) clearChatTimer();
		}, intervalMs);
	}

	function teardown(): void {
		clearChatTimer();
		stopWobble();
	}

	onMount(() => {
		startFlow('idle');
		return teardown;
	});
	onDestroy(teardown);
</script>

<div class="demo-stream-layout">
	<div class="demo-stream-body">
		<DemoStreamStage state={selected} {score} />
		<DemoStreamChat hypeState={selected} {messages} />
	</div>
	<DemoStreamControls {selected} onSelect={startFlow} />
</div>
