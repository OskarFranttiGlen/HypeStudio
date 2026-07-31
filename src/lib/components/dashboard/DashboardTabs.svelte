<script lang="ts">
	import { ChartColumn, Clapperboard, LayoutDashboard, Settings, UserRound } from '@lucide/svelte';
	import { preloadCode, preloadData } from '$app/navigation';
	import { onMount } from 'svelte';
	import { DASHBOARD_TAB_HREFS, shouldHandleTabClick, type DashboardTabId } from './dashboard-nav';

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

	onMount(() => {
		let i = 0;
		const warm = (): void => {
			const tab = tabs[i++];
			if (!tab) return;
			void preloadCode(tab.href)
				.catch(() => {})
				.finally(() => {
					window.setTimeout(warm, 50);
				});
		};
		warm();
	});

	function onTabPointerDown(tab: (typeof tabs)[number], event: PointerEvent): void {
		if (!shouldHandleTabClick(event)) return;
		void preloadData(tab.href).catch(() => {});
	}
</script>

<nav class="dash-tabs" aria-label="Dashboard">
	{#each tabs as tab (tab.id)}
		<a
			href={tab.href}
			data-sveltekit-preload-code="hover"
			data-sveltekit-noscroll
			data-sveltekit-keepfocus
			aria-current={current === tab.id ? 'page' : undefined}
			onpointerdown={(e) => onTabPointerDown(tab, e)}
		>
			<tab.Icon size={14} strokeWidth={2.25} aria-hidden="true" />
			{tab.label}
		</a>
	{/each}
</nav>
