<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title?: string;
		lead?: string;
		class?: string;
		children: Snippet;
	}

	let { title, lead, class: className = '', children }: Props = $props();
</script>

<section class="dash-page {className}">
	{#if title}
		<header class="dash-page-header">
			<h1 class="dash-page-title">{title}</h1>
			{#if lead}
				<p class="dash-page-lead">{lead}</p>
			{/if}
		</header>
	{/if}
	{@render children()}
</section>
