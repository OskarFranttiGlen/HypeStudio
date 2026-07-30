<script lang="ts">
	import DashboardPageShell from '$lib/components/dashboard/DashboardPageShell.svelte';
	import ProfileConnectionsCard from '$lib/components/dashboard/ProfileConnectionsCard.svelte';
	import ProfileHeroCard from '$lib/components/dashboard/ProfileHeroCard.svelte';
	import ProfileSessionsCard from '$lib/components/dashboard/ProfileSessionsCard.svelte';
	import { dashboardMock } from '$lib/components/dashboard/mock-data';
</script>

<svelte:head><title>Profile · Hype Studio</title></svelte:head>

<DashboardPageShell title="Profile" lead="Channel identity, past sessions, and connected services.">
	<ProfileHeroCard
		avatarInitials={dashboardMock.avatarInitials}
		displayName={dashboardMock.displayName}
		channel={dashboardMock.channel}
		bio={dashboardMock.bio}
		followersLabel={dashboardMock.followersLabel}
		joinedLabel={dashboardMock.joinedLabel}
		kickUrl={dashboardMock.kickUrl}
		live={dashboardMock.live}
	/>
	<div class="profile-grid">
		<ProfileSessionsCard sessions={dashboardMock.pastSessions} />
		<ProfileConnectionsCard />
	</div>
</DashboardPageShell>
