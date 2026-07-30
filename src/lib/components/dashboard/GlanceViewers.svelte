<script lang="ts">
	interface Props {
		value: string;
		hint?: string;
	}

	let { value, hint = 'Live now' }: Props = $props();
</script>

<p class="glance-viewers" aria-label="Viewers {value}">
	<span class="glance-viewers-value">{value}</span>
	<span class="glance-viewers-label">viewers · {hint}</span>
</p>
