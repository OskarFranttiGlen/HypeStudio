<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import capcutLogo from '$lib/assets/editors/capcut-icon.png';
	import { exportClipToEditor, openClipVod } from './clip-row-actions';
	import type { ClipSuggestion } from './mock-data';

	interface Props {
		clip: ClipSuggestion;
	}

	let { clip }: Props = $props();

	let exportedLabel = $state<string | null>(null);
	let exportTimer: ReturnType<typeof setTimeout> | undefined;

	function exportCapCut(): void {
		exportedLabel = exportClipToEditor(clip, 'capcut');
		clearTimeout(exportTimer);
		exportTimer = setTimeout(() => {
			exportedLabel = null;
		}, 2000);
	}

	function openVod(): void {
		openClipVod(clip);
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
		<button
			type="button"
			class="clip-editor-btn"
			onclick={exportCapCut}
			aria-label="Download clip at {clip.minuteLabel} for CapCut"
		>
			<img class="clip-editor-logo" src={capcutLogo} alt="" width="16" height="16" />
			{exportedLabel ?? 'CapCut'}
		</button>
		{#if clip.vodUrl}
			<button
				type="button"
				class="clip-vod-btn"
				onclick={openVod}
				aria-label="Open VOD at {clip.minuteLabel}"
			>
				<ExternalLink size={13} strokeWidth={2.25} aria-hidden="true" />
				VOD
			</button>
		{/if}
	</div>
</li>
