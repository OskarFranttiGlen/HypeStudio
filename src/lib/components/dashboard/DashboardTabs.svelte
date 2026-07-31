<script lang="ts">
	import { ChartColumn, Clapperboard, LayoutDashboard, Settings, UserRound } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { DASHBOARD_TAB_HREFS, type DashboardTabId } from './dashboard-nav';

	interface Props {
		current: DashboardTabId;
	}

	let { current }: Props = $props();

	const tabs = [
		{
			id: 'overview' as const,
			href: DASHBOARD_TAB_HREFS.overview,
			label: 'Overview',
			Icon: LayoutDashboard
		},
		{
			id: 'studio' as const,
			href: DASHBOARD_TAB_HREFS.studio,
			label: 'Studio',
			Icon: Clapperboard
		},
		{
			id: 'analytics' as const,
			href: DASHBOARD_TAB_HREFS.analytics,
			label: 'Analytics',
			Icon: ChartColumn
		},
		{
			id: 'settings' as const,
			href: DASHBOARD_TAB_HREFS.settings,
			label: 'Settings',
			Icon: Settings
		},
		{ id: 'profile' as const, href: DASHBOARD_TAB_HREFS.profile, label: 'Profile', Icon: UserRound }
	];
</script>

<nav class="dash-tabs" aria-label="Dashboard">
	{#each tabs as tab (tab.id)}
		<a
			href={resolve(tab.href)}
			data-sveltekit-reload
			aria-current={current === tab.id ? 'page' : undefined}
		>
			<tab.Icon size={14} strokeWidth={2.25} aria-hidden="true" />
			{tab.label}
		</a>
	{/each}
</nav>
