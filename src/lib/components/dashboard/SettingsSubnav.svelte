<script lang="ts">
	import { Gauge, Layers, PawPrint, SlidersHorizontal, ToggleLeft } from '@lucide/svelte';

	export type SettingsSection = 'pets' | 'levels' | 'engine' | 'overlay' | 'features';

	interface Props {
		section: SettingsSection;
		onselect: (section: SettingsSection) => void;
	}

	let { section, onselect }: Props = $props();

	const sections = [
		{ id: 'pets' as const, label: 'Pets', Icon: PawPrint },
		{ id: 'levels' as const, label: 'Levels', Icon: Layers },
		{ id: 'engine' as const, label: 'Engine', Icon: Gauge },
		{ id: 'overlay' as const, label: 'Overlay', Icon: SlidersHorizontal },
		{ id: 'features' as const, label: 'Features', Icon: ToggleLeft }
	];
</script>

<nav class="settings-subnav" aria-label="Settings sections">
	{#each sections as item (item.id)}
		<button
			type="button"
			aria-current={section === item.id}
			onclick={() => onselect(item.id)}
		>
			<item.Icon size={14} strokeWidth={2.25} aria-hidden="true" />
			{item.label}
		</button>
	{/each}
</nav>
