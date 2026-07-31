<script lang="ts">
	import DashboardPageShell from '$lib/components/dashboard/DashboardPageShell.svelte';
	import ProfileConnectionsCard from '$lib/components/dashboard/ProfileConnectionsCard.svelte';
	import ProfileHeroCard from '$lib/components/dashboard/ProfileHeroCard.svelte';
	import ProfileSessionsCard from '$lib/components/dashboard/ProfileSessionsCard.svelte';
	import { dashboardMock } from '$lib/components/dashboard/mock-data';
	import type { ProfileViewModel } from '$lib/components/dashboard/profile-model';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const profile = $derived<ProfileViewModel>(
		data.useMockFallback
			? {
					displayName: dashboardMock.displayName,
					channel: dashboardMock.channel,
					bio: dashboardMock.bio,
					avatarInitials: dashboardMock.avatarInitials,
					kickUrl: dashboardMock.kickUrl,
					live: dashboardMock.live,
					followersLabel: dashboardMock.followersLabel,
					joinedLabel: dashboardMock.joinedLabel,
					pastSessions: dashboardMock.pastSessions,
					kickConnected: false,
					supabaseConnected: false
				}
			: data.profile
	);
</script>

<svelte:head><title>Profile · Hype Studio</title></svelte:head>

<DashboardPageShell title="Profile" lead="Channel identity, past sessions, and connected services.">
	<ProfileHeroCard
		avatarInitials={profile.avatarInitials}
		displayName={profile.displayName}
		channel={profile.channel}
		{...profile.bio ? { bio: profile.bio } : {}}
		{...profile.followersLabel ? { followersLabel: profile.followersLabel } : {}}
		{...profile.joinedLabel ? { joinedLabel: profile.joinedLabel } : {}}
		kickUrl={profile.kickUrl}
		live={profile.live}
	/>
	<div class="profile-grid">
		<ProfileSessionsCard sessions={profile.pastSessions} />
		<ProfileConnectionsCard
			kickConnected={profile.kickConnected}
			supabaseConnected={profile.supabaseConnected}
			webhookConnected={data.webhookConnected}
		/>
	</div>
</DashboardPageShell>
