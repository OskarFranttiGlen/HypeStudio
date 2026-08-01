<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		id: string;
		label: string;
		value: number;
		min?: number;
		max?: number;
		step?: number;
		disabled?: boolean;
		hint?: string;
		/** CSS color for the slider thumb / value (e.g. Kick role accent). */
		accent?: string;
		Icon?: Component<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' }>;
		format?: (value: number) => string;
		onchange?: (value: number) => void;
	}

	let {
		id,
		label,
		value,
		min = 0,
		max = 100,
		step = 1,
		disabled = false,
		hint,
		accent,
		Icon,
		format = (next: number) => String(next),
		onchange
	}: Props = $props();

	function onInput(event: Event): void {
		onchange?.(Number((event.currentTarget as HTMLInputElement).value));
	}
</script>

<div class="range-control" style:--range-accent={accent ?? 'var(--kick-green)'}>
	<div class="range-control-head">
		<label for={id} class="range-control-label">
			{#if Icon}
				<span class="range-control-icon" aria-hidden="true">
					<Icon size={14} strokeWidth={2.25} />
				</span>
			{/if}
			{label}
		</label>
		<strong aria-live="polite">{format(value)}</strong>
	</div>
	{#if hint}
		<p class="dash-muted range-hint">{hint}</p>
	{/if}
	<input
		{id}
		type="range"
		{min}
		{max}
		{step}
		{disabled}
		{value}
		aria-valuenow={value}
		aria-valuemin={min}
		aria-valuemax={max}
		aria-label={label}
		oninput={onInput}
	/>
</div>
