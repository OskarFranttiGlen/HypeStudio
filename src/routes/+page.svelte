<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import logo from '$lib/assets/logo.svg';

	let { data, form } = $props();
	let signingIn = $state(false);

	const session = $derived(data.session);
	const user = $derived(data.user);
	const callbackUrl = $derived(`${page.url.origin}/auth/callback`);

	const features = [
		{
			icon: '🐾',
			title: 'Hype Pet',
			body: 'An 8-bit retro companion sprite on your overlay that reacts instantly to chat sentiment and volume.'
		},
		{
			icon: '⚡',
			title: 'Weighted Hype Engine',
			body: 'Not just raw velocity. Mods, subs, and long-time chatters carry the weight that actually matters.'
		},
		{
			icon: '🧠',
			title: 'AI Sentiment',
			body: 'Gemini 2.5 Flash Lite explains why chat is reacting — "clutch play in Round 5" — during hype spikes.'
		},
		{
			icon: '🎬',
			title: 'Clip Timestamps',
			body: 'Post-stream analytics pinpoints exactly when your stream was most clippable. No more VOD scrubbing.'
		}
	];

	const states = [
		{ name: 'idle', emoji: '😴', desc: 'Low activity' },
		{ name: 'active', emoji: '👋', desc: 'Normal chat' },
		{ name: 'hyped', emoji: '😎', desc: 'High engagement' },
		{ name: 'feral', emoji: '🔥', desc: 'Peak hype' }
	];
</script>

<svelte:head>
	<title>Hype Studio — Real-time stream companion for KICK</title>
	<meta
		name="description"
		content="Turn chaotic chat activity into a living visual character on-stream, with pinpoint analytics on when your stream was most clippable."
	/>
	<meta property="og:title" content="Hype Studio" />
	<meta property="og:description" content="Real-time stream companion for KICK streamers." />
</svelte:head>

<div class="page">
	<header class="header">
		<a class="wordmark" href="/">
			<img src={logo} alt="Hype Studio" width="2400" height="1309" />
		</a>
		<nav class="header-nav" aria-label="Primary">
			<a href="/docs/ARCHITECTURE.md">Docs</a>
			<a href="/docs/ROADMAP.md">Roadmap</a>
			<a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
			{#if session}
				<a class="nav-cta" href="/test">Dashboard</a>
			{/if}
		</nav>
	</header>

	<main>
		<section class="hero">
			<img class="hero-logo" src={logo} alt="Hype Studio" width="2400" height="1309" />
			<h1 class="hero-title">Real-time stream companion<br /><span>for KICK streamers.</span></h1>
			<p class="hero-sub">
				Turn chaotic chat activity into a living visual character on-stream — and get pinpoint
				analytics on when your stream was most clippable.
			</p>

			{#if form && !form.ok}
				<div class="alert" role="alert">
					<strong>Sign-in failed.</strong>
					{form.error}
				</div>
			{/if}

			<div class="cta-row">
				{#if session}
					<a class="btn primary" href="/test">Go to dashboard →</a>
					<p class="cta-meta">Signed in as {user?.email ?? user?.id}</p>
				{:else}
					<form
						method="POST"
						action="?/signIn"
						use:enhance={() => {
							signingIn = true;
							return async ({ update }) => {
								await update();
								signingIn = false;
								if (form?.ok && form.url) {
									window.location.href = form.url;
								}
							};
						}}
					>
						<input type="hidden" name="redirectTo" value={callbackUrl} />
						<button type="submit" class="btn primary" disabled={signingIn}>
							{signingIn ? 'Redirecting…' : 'Sign in with Kick'}
						</button>
					</form>
					<a class="btn ghost" href="/docs/ARCHITECTURE.md">How it works</a>
				{/if}
			</div>

			<ul class="states" aria-label="Hype Pet states">
				{#each states as s (s.name)}
					<li class="state-chip" data-state={s.name}>
						<span class="state-emoji">{s.emoji}</span>
						<span class="state-label">{s.name}</span>
						<span class="state-desc">{s.desc}</span>
					</li>
				{/each}
			</ul>
		</section>

		<section class="features" aria-label="Features">
			{#each features as f (f.title)}
				<article class="feature-card">
					<div class="feature-icon" aria-hidden="true">{f.icon}</div>
					<h3>{f.title}</h3>
					<p>{f.body}</p>
				</article>
			{/each}
		</section>
	</main>

	<footer class="footer">
		<p>
			Built for KICK streamers · <a href="/docs/ROADMAP.md">Roadmap</a> ·
			<a href="/test">OAuth Tester</a>
		</p>
	</footer>
</div>

<style>
	.page {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		max-width: 1100px;
		margin: 0 auto;
		padding: 0 1.25rem;
	}

	/* Header */
	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1.5rem 0;
		border-bottom: 1px solid var(--border);
		position: sticky;
		top: 0;
		background: color-mix(in srgb, var(--kick-dark-bg) 92%, transparent);
		backdrop-filter: blur(8px);
		z-index: 10;
	}
	.wordmark img {
		height: 64px;
		width: auto;
		display: block;
	}
	.header-nav {
		display: flex;
		align-items: center;
		gap: 1.25rem;
	}
	.header-nav a {
		color: var(--kick-text-gray);
		text-decoration: none;
		font-size: 0.9rem;
		font-weight: 500;
		transition: color 0.15s ease;
	}
	.header-nav a:hover {
		color: var(--foreground);
	}
	.nav-cta {
		background: var(--kick-green);
		color: var(--kick-dark-bg) !important;
		padding: 0.4rem 0.9rem;
		border-radius: 0.4rem;
		font-weight: 700;
	}
	.nav-cta:hover {
		filter: brightness(1.1);
		color: var(--kick-dark-bg) !important;
	}

	/* Hero */
	main {
		flex: 1;
	}
	.hero {
		text-align: center;
		padding: 4rem 0 3rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.hero-logo {
		width: min(70vw, 420px);
		height: auto;
		margin-bottom: 0.5rem;
	}
	.hero-title {
		font-family: var(--font-pixel);
		font-size: clamp(1.1rem, 3.5vw, 2rem);
		line-height: 1.4;
		margin: 0;
		color: var(--foreground);
		letter-spacing: 0.03em;
	}
	.hero-title span {
		color: var(--kick-green);
	}
	.hero-sub {
		max-width: 560px;
		color: var(--kick-text-gray);
		font-size: 1.05rem;
		line-height: 1.6;
		margin: 0;
	}

	/* Alert */
	.alert {
		background: color-mix(in srgb, #ef4444 12%, transparent);
		border: 1px solid #ef4444;
		color: #fca5a5;
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;
		font-size: 0.9rem;
		max-width: 480px;
	}

	/* CTA */
	.cta-row {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		margin-top: 0.5rem;
	}
	.btn {
		font-family: var(--font-silk);
		font-size: 1rem;
		font-weight: 700;
		padding: 0.85rem 1.75rem;
		border-radius: 0.5rem;
		border: none;
		cursor: pointer;
		text-decoration: none;
		transition:
			filter 0.15s ease,
			transform 0.1s ease,
			border-color 0.15s ease;
	}
	.btn.primary {
		background: var(--kick-green);
		color: var(--kick-dark-bg);
	}
	.btn.primary:hover:not(:disabled) {
		filter: brightness(1.1);
	}
	.btn.primary:active:not(:disabled) {
		transform: translateY(1px);
	}
	.btn.ghost {
		background: transparent;
		color: var(--foreground);
		border: 1px solid var(--border);
	}
	.btn.ghost:hover {
		border-color: var(--kick-green);
		color: var(--kick-green);
	}
	.btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.cta-meta {
		color: var(--kick-text-gray);
		font-size: 0.85rem;
		margin: 0;
	}

	/* States */
	.states {
		list-style: none;
		padding: 0;
		margin: 2.5rem 0 0;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.75rem;
		width: 100%;
		max-width: 640px;
	}
	.state-chip {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		padding: 0.85rem 0.5rem;
		background: var(--card);
		border: 1px solid var(--border);
		border-radius: 0.6rem;
		transition: border-color 0.15s ease;
	}
	.state-chip:hover {
		border-color: var(--kick-green);
	}
	.state-chip[data-state='feral'] {
		border-color: color-mix(in srgb, var(--kick-green) 50%, var(--border));
	}
	.state-emoji {
		font-size: 1.5rem;
		line-height: 1;
	}
	.state-label {
		font-family: var(--font-silk);
		font-size: 0.8rem;
		color: var(--foreground);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.state-desc {
		font-size: 0.7rem;
		color: var(--kick-text-gray);
	}

	/* Features */
	.features {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 1rem;
		padding: 2rem 0 4rem;
	}
	.feature-card {
		background: var(--card);
		border: 1px solid var(--border);
		border-radius: 0.75rem;
		padding: 1.5rem;
		transition:
			border-color 0.15s ease,
			transform 0.15s ease;
	}
	.feature-card:hover {
		border-color: color-mix(in srgb, var(--kick-green) 40%, var(--border));
		transform: translateY(-2px);
	}
	.feature-icon {
		font-size: 1.75rem;
		line-height: 1;
		margin-bottom: 0.75rem;
	}
	.feature-card h3 {
		font-size: 1.05rem;
		margin: 0 0 0.5rem;
		color: var(--foreground);
	}
	.feature-card p {
		margin: 0;
		color: var(--kick-text-gray);
		font-size: 0.9rem;
		line-height: 1.6;
	}

	/* Footer */
	.footer {
		border-top: 1px solid var(--border);
		padding: 1.5rem 0;
		text-align: center;
		color: var(--kick-text-gray);
		font-size: 0.85rem;
	}
	.footer a {
		color: var(--foreground);
		text-decoration: none;
	}
	.footer a:hover {
		color: var(--kick-green);
	}

	/* Responsive */
	@media (max-width: 600px) {
		.states {
			grid-template-columns: repeat(2, 1fr);
		}
		.header-nav {
			gap: 0.85rem;
		}
		.header-nav a {
			font-size: 0.85rem;
		}
		.hero {
			padding: 2.5rem 0 2rem;
		}
	}
</style>
