<script lang="ts">
	import { enhance } from '$app/forms';
	import type { Session, User } from '@supabase/supabase-js';

	interface Props {
		session: Session;
		user: User | null;
	}

	let { session, user }: Props = $props();
	let isSigningOut = $state(false);

	const sessionSummary = $derived({
		access_token: session.access_token?.slice(0, 20) + '…',
		refresh_token: session.refresh_token?.slice(0, 20) + '…',
		expires_at: session.expires_at,
		token_type: session.token_type
	});
</script>

<section class="card">
	<h2>Signed in ✓</h2>
	<dl class="info">
		<div>
			<dt>User ID</dt>
			<dd>{user?.id ?? '—'}</dd>
		</div>
		<div>
			<dt>Email</dt>
			<dd>{user?.email ?? '—'}</dd>
		</div>
		<div>
			<dt>Provider</dt>
			<dd>{user?.app_metadata.provider ?? '—'}</dd>
		</div>
		<div>
			<dt>Provider ID</dt>
			<dd>{user?.app_metadata.provider_id ?? '—'}</dd>
		</div>
		<div>
			<dt>Expires</dt>
			<dd>{session.expires_at ? new Date(session.expires_at * 1000).toISOString() : '—'}</dd>
		</div>
	</dl>
	<details>
		<summary>Raw user metadata</summary>
		<pre>{JSON.stringify(user?.user_metadata, null, 2)}</pre>
	</details>
	<details>
		<summary>Raw app_metadata</summary>
		<pre>{JSON.stringify(user?.app_metadata, null, 2)}</pre>
	</details>
	<details>
		<summary>Raw session (tokens)</summary>
		<pre>{JSON.stringify(sessionSummary, null, 2)}</pre>
	</details>
	<form
		method="POST"
		action="?/signOut"
		use:enhance={() => {
			isSigningOut = true;
			return async ({ update }) => {
				await update();
				isSigningOut = false;
			};
		}}
	>
		<button type="submit" class="danger" disabled={isSigningOut}>Sign out</button>
	</form>
</section>
