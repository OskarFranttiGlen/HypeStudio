<script lang="ts">
	import DemoStreamChat from './DemoStreamChat.svelte';
	import { demoChatFlowIntervalMs, loopingChatWindow } from './demo-chat-flow';
	import { demoChatForState } from './demo-stream-mock';
	import { mergeChatWithRewardDrops } from './hype-reward-drop';
	import type { HypeState } from './studio-config';

	interface Props {
		hypeState: HypeState;
	}

	let { hypeState }: Props = $props();

	const MINI_WINDOW = 6;
	/** Start full so the chat card does not grow as lines drip in. */
	let chatTick = $state(MINI_WINDOW);

	const messages = $derived(
		loopingChatWindow(
			mergeChatWithRewardDrops(hypeState, demoChatForState(hypeState)),
			chatTick,
			MINI_WINDOW
		)
	);

	$effect(() => {
		const state = hypeState;
		chatTick = MINI_WINDOW;
		const timer = setInterval(() => {
			chatTick += 1;
		}, demoChatFlowIntervalMs(state));
		return () => clearInterval(timer);
	});
</script>

<div class="overview-mini-chat">
	<DemoStreamChat {hypeState} {messages} title="Simulated chat" />
</div>
