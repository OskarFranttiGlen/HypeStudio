<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import DemoStreamChat from './DemoStreamChat.svelte';
	import DemoStreamControls from './DemoStreamControls.svelte';
	import DemoStreamStage from './DemoStreamStage.svelte';
	import { demoChatFlowIntervalMs, flowedChatLines } from './demo-chat-flow';
	import { demoChatForState, demoScoreForState } from './demo-stream-mock';
	import type { HypeState } from './studio-config';
	import { studio } from './studio-store.svelte';

	let selected = $state<HypeState>('idle');
	let visibleCount = $state(1);
	let timer: ReturnType<typeof setInterval> | null = null;

	const score = $derived(demoScoreForState(selected, studio.config.levels));
	const source = $derived(demoChatForState(selected));
	const messages = $derived(flowedChatLines(source, visibleCount));

	function clearTimer(): void {
		if (timer) {
			clearInterval(timer);
			timer = null;
		}
	}

	function startFlow(state: HypeState): void {
		clearTimer();
		selected = state;
		const lines = demoChatForState(state);
		visibleCount = Math.min(1, lines.length);
		if (lines.length <= 1) return;
		const intervalMs = demoChatFlowIntervalMs(lines.length);
		timer = setInterval(() => {
			visibleCount += 1;
			if (visibleCount >= lines.length) clearTimer();
		}, intervalMs);
	}

	onMount(() => {
		startFlow('idle');
		return clearTimer;
	});
	onDestroy(clearTimer);
</script>

<div class="demo-stream-layout">
	<div class="demo-stream-body">
		<DemoStreamStage state={selected} {score} />
		<DemoStreamChat hypeState={selected} {messages} />
	</div>
	<DemoStreamControls {selected} onSelect={startFlow} />
</div>
