<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import type { DemoChatLine } from './demo-stream-mock';
	import type { HypeState } from './studio-config';

	interface Props {
		hypeState: HypeState;
		messages: DemoChatLine[];
		title?: string;
	}

	let { hypeState, messages, title = 'Demo chat' }: Props = $props();

	function scrollToLatest(count: number): Attachment<HTMLUListElement> {
		return (node) => {
			void count;
			queueMicrotask(() => {
				node.scrollTop = node.scrollHeight;
			});
		};
	}
</script>

<section class="demo-chat" aria-labelledby="demo-chat-title">
	<div class="demo-chat-head">
		<h2 id="demo-chat-title">{title}</h2>
		<span class="dash-muted">{hypeState}</span>
	</div>
	<ul class="demo-chat-list" aria-live="polite" {@attach scrollToLatest(messages.length)}>
		{#each messages as line (line.id)}
			<li class="demo-chat-line demo-chat-line--in">
				{#if line.badge}
					<span class={`demo-chat-badge demo-chat-badge--${line.badge}`}>{line.badge}</span>
				{/if}
				<strong class="demo-chat-user">{line.user}</strong>
				<span class="demo-chat-text">{line.text}</span>
			</li>
		{/each}
	</ul>
</section>
