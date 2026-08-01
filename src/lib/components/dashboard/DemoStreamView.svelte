<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import DemoStreamChat from './DemoStreamChat.svelte';
	import DemoStreamControls from './DemoStreamControls.svelte';
	import DemoStreamStage from './DemoStreamStage.svelte';
	import { demoChatFlowIntervalMs, loopingChatWindow } from './demo-chat-flow';
	import { demoChatForState } from './demo-stream-mock';
	import { mergeChatWithRewardDrops } from './hype-reward-drop';
	import {
		startScoreWobble,
		wobbleBandForState,
		type ScoreWobbleHandle
	} from './preview-score-for-state';
	import type { HypeState } from './studio-config';
	import { beginPreviewScrub, setSessionScore, studio } from './studio-store.svelte';

	let selected = $state<HypeState>('idle');
	let chatTick = $state(1);
	let chatTimer: ReturnType<typeof setInterval> | null = null;
	let wobble: ScoreWobbleHandle | null = null;

	const score = $derived(studio.sessionScore);
	const source = $derived(mergeChatWithRewardDrops(selected, demoChatForState(selected)));
	const messages = $derived(loopingChatWindow(source, chatTick));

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
		chatTick = 1;
		wobble = startScoreWobble(wobbleBandForState(state, studio.config.levels), (next) => {
			setSessionScore(next);
		});
		const intervalMs = demoChatFlowIntervalMs(state);
		chatTimer = setInterval(() => {
			chatTick += 1;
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
