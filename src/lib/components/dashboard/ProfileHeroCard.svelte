<script lang="ts">
	interface Props {
		avatarInitials: string;
		displayName: string;
		channel: string;
		bio?: string;
		followersLabel?: string;
		joinedLabel?: string;
		kickUrl: string;
		live: boolean;
	}

	let {
		avatarInitials,
		displayName,
		channel,
		bio,
		followersLabel,
		joinedLabel,
		kickUrl,
		live
	}: Props = $props();
</script>

<section class="dash-card profile-hero">
	<div class="avatar" aria-hidden="true">{avatarInitials}</div>
	<div>
		<h2>{displayName}</h2>
		<p class="dash-muted">@{channel}</p>
		{#if bio}
			<p class="dash-muted">{bio}</p>
		{/if}
		<div class="profile-meta">
			{#if followersLabel}
				<span class="chip">{followersLabel} followers</span>
			{/if}
			{#if joinedLabel}
				<span class="chip">Joined {joinedLabel}</span>
			{/if}
			{#if live}
				<span class="chip"><span class="live-dot" aria-hidden="true"></span>Live</span>
			{/if}
		</div>
	</div>
	<a class="ghost-btn primary" href={kickUrl} target="_blank" rel="noopener noreferrer">
		View on KICK
	</a>
</section>
