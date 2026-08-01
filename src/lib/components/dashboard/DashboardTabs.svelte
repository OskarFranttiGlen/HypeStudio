<script lang="ts">
	import { LayoutDashboard, Lightbulb, Play, Settings, Spade, UserRound } from '@lucide/svelte';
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
			id: 'settings' as const,
			href: DASHBOARD_TAB_HREFS.settings,
			label: 'Settings',
			Icon: Settings
		},
		{
			id: 'demo' as const,
			href: DASHBOARD_TAB_HREFS.demo,
			label: 'Demo',
			Icon: Play
		},
		{
			id: 'future' as const,
			href: DASHBOARD_TAB_HREFS.future,
			label: 'Future enhancements',
			Icon: Lightbulb
		},
		{
			id: 'bridge' as const,
			href: DASHBOARD_TAB_HREFS.bridge,
			label: 'Wildcard',
			Icon: Spade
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
