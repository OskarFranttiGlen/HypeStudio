<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import logo from '$lib/assets/logo.svg';

	let { data, form } = $props();
	let scope = $state('user:read channel:read chat:read');
	let signingIn = $state(false);
	let signingOut = $state(false);

	const session = $derived(data.session);
	const user = $derived(data.user);
	const callbackUrl = $derived(`${page.url.origin}/auth/callback`);
</script>

<svelte:head>
	<title>Hype Studio — OAuth Tester</title>
</svelte:head>

<main class="wrap">
	<img class="logo" src={logo} alt="Hype Studio" width="2400" height="1309" />

	<h1>Kick OAuth Tester</h1>
	<p class="sub">Test the Supabase custom OAuth provider for Kick.</p>

	{#if form && !form.ok}
		<div class="card error">
			<strong>Sign-in failed</strong>
			<pre>{form.error}</pre>
		</div>
	{/if}

	{#if !session}
		<section class="card">
			<h2>Not signed in</h2>
			<p class="muted">
				Click below to start the Kick OAuth flow via your Supabase custom provider.
			</p>

			<form
				method="POST"
				action="?/signIn"
				use:enhance={() => {
					signingIn = true;
					return async ({ update }) => {
						await update();
						signingIn = false;
						// `form` prop is updated by update(); redirect to OAuth URL on success.
						if (form?.ok && form.url) {
							window.location.href = form.url;
						}
					};
				}}
			>
				<label for="scope">Scopes (space-separated)</label>
				<input id="scope" name="scope" type="text" bind:value={scope} />
				<input type="hidden" name="redirectTo" value={callbackUrl} />
				<button type="submit" disabled={signingIn}>
					{signingIn ? 'Redirecting…' : 'Sign in with Kick'}
				</button>
			</form>
		</section>
	{:else}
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
				<pre>{JSON.stringify(
						{
							access_token: session.access_token?.slice(0, 20) + '…',
							refresh_token: session.refresh_token?.slice(0, 20) + '…',
							expires_at: session.expires_at,
							token_type: session.token_type
						},
						null,
						2
					)}</pre>
			</details>

			<form
				method="POST"
				action="?/signOut"
				use:enhance={() => {
					signingOut = true;
					return async ({ update }) => {
						await update();
						signingOut = false;
					};
				}}
			>
				<button type="submit" class="danger" disabled={signingOut}>Sign out</button>
			</form>
		</section>
	{/if}

	<p class="hint">
		Provider name <code>custom:kick</code> must match the identifier configured in your Supabase
		project (Auth → Providers → Custom Providers). The <code>custom:</code> prefix is required.
	</p>
</main>

<style>
	.wrap {
		max-width: 640px;
		margin: 0 auto;
		padding: 2rem 1.25rem 4rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.logo {
		width: min(60vw, 280px);
		height: auto;
		margin: 0 auto 0.5rem;
	}
	h1 {
		font-family: var(--font-pixel);
		font-size: clamp(1rem, 3vw, 1.5rem);
		color: var(--kick-green);
		margin: 0;
		text-align: center;
		letter-spacing: 0.05em;
	}
	.sub {
		text-align: center;
		color: var(--kick-text-gray);
		margin: 0;
		font-size: 0.9rem;
	}
	.card {
		background: var(--card);
		border: 1px solid var(--border);
		border-radius: 0.75rem;
		padding: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.card.error {
		border-color: #ef4444;
	}
	.card.error pre {
		color: #fca5a5;
		white-space: pre-wrap;
		margin: 0.25rem 0 0;
		font-size: 0.85rem;
	}
	h2 {
		margin: 0;
		font-size: 1.1rem;
	}
	.muted {
		color: var(--kick-text-gray);
		margin: 0;
		font-size: 0.9rem;
	}
	form {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	label {
		font-size: 0.8rem;
		color: var(--kick-text-gray);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	input[type='text'] {
		background: var(--kick-dark-bg);
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		padding: 0.6rem 0.75rem;
		color: var(--foreground);
		font-family: ui-monospace, monospace;
		font-size: 0.85rem;
	}
	input[type='text']:focus {
		outline: none;
		border-color: var(--kick-green);
	}
	button {
		background: var(--kick-green);
		color: var(--kick-dark-bg);
		border: none;
		border-radius: 0.5rem;
		padding: 0.7rem 1rem;
		font-weight: 700;
		cursor: pointer;
		font-size: 0.95rem;
		transition: filter 0.15s ease;
	}
	button:hover:not(:disabled) {
		filter: brightness(1.1);
	}
	button:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	button.danger {
		background: transparent;
		color: #ef4444;
		border: 1px solid #ef4444;
	}
	.info {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0.5rem;
		margin: 0;
	}
	.info div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.4rem 0;
		border-bottom: 1px solid var(--border);
	}
	.info dt {
		color: var(--kick-text-gray);
		font-size: 0.85rem;
	}
	.info dd {
		margin: 0;
		font-family: ui-monospace, monospace;
		font-size: 0.85rem;
		text-align: right;
		word-break: break-all;
	}
	details {
		background: var(--kick-dark-bg);
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		padding: 0.6rem 0.75rem;
	}
	summary {
		cursor: pointer;
		color: var(--kick-text-gray);
		font-size: 0.85rem;
	}
	pre {
		margin: 0.5rem 0 0;
		font-size: 0.8rem;
		overflow-x: auto;
		color: var(--foreground);
	}
	.hint {
		color: var(--kick-text-gray);
		font-size: 0.8rem;
		text-align: center;
		margin: 0.5rem 0 0;
	}
	code {
		background: var(--card);
		padding: 0.1rem 0.35rem;
		border-radius: 0.25rem;
		font-size: 0.85em;
	}
</style>
