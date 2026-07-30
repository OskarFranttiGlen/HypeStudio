<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import capcutLogo from '$lib/assets/editors/capcut-icon.png';
	import davinciLogo from '$lib/assets/editors/davinci-icon.png';
	import premiereLogo from '$lib/assets/editors/premiere-icon.png';
	import type { ClipSuggestion } from './mock-data';

	interface Props {
		clip: ClipSuggestion;
	}

	let { clip }: Props = $props();

	const editors = [
		{ id: 'capcut', label: 'CapCut', logo: capcutLogo },
		{ id: 'premiere', label: 'Premiere', logo: premiereLogo },
		{ id: 'davinci', label: 'DaVinci', logo: davinciLogo }
	] as const;

	let exported = $state<string | null>(null);
	let exportTimer: ReturnType<typeof setTimeout> | undefined;

	function exportTo(editorId: (typeof editors)[number]['id']): void {
		exported = editorId;
		clearTimeout(exportTimer);
		exportTimer = setTimeout(() => (exported = null), 2000);
	}

	function openVod(): void {
		// TODO: link to VOD timestamp when Kick VOD URL wiring lands
	}
</script>

<li class="clip-row">
	<div class="clip-row-main">
		<span class="clip-time">{clip.minuteLabel}</span>
		<div class="clip-row-body">
			<p class="clip-summary">{clip.summary}</p>
			<span class="clip-score">Score {clip.clipScore}</span>
		</div>
	</div>
	<div class="clip-row-actions">
		{#each editors as editor (editor.id)}
			<button
				type="button"
				class="clip-editor-btn"
				onclick={() => exportTo(editor.id)}
				aria-label="Send clip at {clip.minuteLabel} to {editor.label}"
			>
				<img class="clip-editor-logo" src={editor.logo} alt="" width="16" height="16" />
				{exported === editor.id ? 'Sent ✓' : editor.label}
			</button>
		{/each}
		<button
			type="button"
			class="clip-vod-btn"
			onclick={openVod}
			aria-label="Open VOD at {clip.minuteLabel}"
		>
			<ExternalLink size={13} strokeWidth={2.25} aria-hidden="true" />
			VOD
		</button>
	</div>
</li>
