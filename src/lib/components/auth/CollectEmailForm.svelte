<script lang="ts">
	interface FormResult {
		ok: boolean;
		error: string | null;
		sent: boolean;
	}

	interface Props {
		next: string;
		form?: FormResult | null;
	}

	let { next, form = null }: Props = $props();
</script>

<section class="card" aria-labelledby="email-heading">
	{#if form?.sent}
		<h1 id="email-heading">Check your inbox</h1>
		<p class="muted">We sent a confirmation link. Open it, then continue to your dashboard.</p>
		<a class="btn" href={next}>Continue to dashboard</a>
	{:else}
		<h1 id="email-heading">One more step</h1>
		<p class="muted">
			Kick does not share a verified email. Add yours for account recovery and product updates.
		</p>
		<form method="POST" action="?/submit">
			<input type="hidden" name="next" value={next} />
			<label class="field">
				<span>Email</span>
				<input
					type="email"
					name="email"
					required
					autocomplete="email"
					placeholder="you@example.com"
				/>
			</label>
			{#if form?.error}
				<p class="error" role="alert">{form.error}</p>
			{/if}
			<button type="submit" class="btn">Send confirmation link</button>
		</form>
	{/if}
</section>

<style>
	.card {
		width: min(100%, 28rem);
		padding: 2rem;
		border-radius: 1rem;
		background: color-mix(in srgb, var(--kick-surface) 92%, transparent);
		border: 1px solid color-mix(in srgb, var(--kick-border) 70%, transparent);
	}

	h1 {
		margin: 0 0 0.75rem;
		font-family: var(--font-sans);
		font-weight: 700;
		font-size: 1.5rem;
		color: var(--kick-text-white);
	}

	.muted {
		margin: 0 0 1.25rem;
		color: var(--kick-text-gray);
		line-height: 1.5;
	}

	.field {
		display: grid;
		gap: 0.35rem;
		margin-bottom: 1rem;
		color: var(--kick-text-gray);
		font-size: 0.875rem;
	}

	input {
		padding: 0.65rem 0.75rem;
		border-radius: 0.5rem;
		border: 1px solid var(--kick-border);
		background: var(--kick-bg);
		color: var(--kick-text-white);
	}

	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		padding: 0.75rem 1rem;
		border: 0;
		border-radius: 0.5rem;
		background: var(--kick-green);
		color: var(--kick-bg);
		font-weight: 600;
		text-decoration: none;
		cursor: pointer;
	}

	.error {
		margin: 0 0 0.75rem;
		color: #f87171;
		font-size: 0.875rem;
	}
</style>
