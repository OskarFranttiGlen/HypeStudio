<script lang="ts">
	import { Gauge, PawPrint, SlidersHorizontal, ToggleLeft } from '@lucide/svelte';

	export type SettingsSection = 'pets' | 'engine' | 'overlay' | 'features';

	interface Props {
		section: SettingsSection;
	}

	let { section = $bindable() }: Props = $props();

	const sections = [
		{ id: 'engine' as const, label: 'Engine', Icon: Gauge },
		{ id: 'pets' as const, label: 'Pet', Icon: PawPrint },
		{ id: 'overlay' as const, label: 'Overlay', Icon: SlidersHorizontal },
		{ id: 'features' as const, label: 'Features', Icon: ToggleLeft }
	];
</script>

<nav class="settings-subnav" aria-label="Settings sections">
	{#each sections as item (item.id)}
		<button
			type="button"
			aria-current={section === item.id ? 'true' : undefined}
			onclick={() => (section = item.id)}
		>
			<item.Icon size={14} strokeWidth={2.25} aria-hidden="true" />
			{item.label}
		</button>
	{/each}
</nav>
