<script lang="ts">
	interface Props {
		id: string;
		label: string;
		value: number;
		min?: number;
		max?: number;
		step?: number;
		disabled?: boolean;
		hint?: string;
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
		format = (next: number) => String(next),
		onchange
	}: Props = $props();

	function onInput(event: Event): void {
		onchange?.(Number((event.currentTarget as HTMLInputElement).value));
	}
</script>

<div class="range-control">
	<div class="range-control-head">
		<label for={id}>{label}</label>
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
