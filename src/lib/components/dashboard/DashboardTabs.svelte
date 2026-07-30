<script lang="ts">
	import { ChartColumn, Clapperboard, LayoutDashboard, Settings, UserRound } from '@lucide/svelte';

	type TabId = 'overview' | 'studio' | 'analytics' | 'settings' | 'profile';

	interface Props {
		current: TabId;
	}

	let { current }: Props = $props();

	const tabs = [
		{ id: 'overview' as const, href: '/dashboard', label: 'Overview', Icon: LayoutDashboard },
		{ id: 'studio' as const, href: '/dashboard/studio', label: 'Studio', Icon: Clapperboard },
		{
			id: 'analytics' as const,
			href: '/dashboard/analytics',
			label: 'Analytics',
			Icon: ChartColumn
		},
		{ id: 'settings' as const, href: '/dashboard/settings', label: 'Settings', Icon: Settings },
		{ id: 'profile' as const, href: '/dashboard/profile', label: 'Profile', Icon: UserRound }
	];
</script>

<nav class="dash-tabs" aria-label="Dashboard">
	{#each tabs as tab (tab.id)}
		<a href={tab.href} aria-current={current === tab.id ? 'page' : undefined}>
			<tab.Icon size={14} strokeWidth={2.25} aria-hidden="true" />
			{tab.label}
		</a>
	{/each}
</nav>
