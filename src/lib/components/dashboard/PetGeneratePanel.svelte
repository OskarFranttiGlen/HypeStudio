<script lang="ts">
	import { HYPE_STATES, type HypeState } from './studio-config';
	import { applyGeneratedPet, studio } from './studio-store.svelte';

	let style = $state('cute orange fox mascot with chunky headphones');
	let busy = $state(false);
	let message = $state('');
	let scope = $state<'all' | HypeState>('all');

	async function generate(): Promise<void> {
		if (busy) return;
		busy = true;
		message = 'Generating base pet, then editing poses + animation frames… ~2–4 min for all states';
		try {
			const states = scope === 'all' ? [...HYPE_STATES] : [scope];
			const response = await fetch('/api/studio/pets/generate', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					style: style.trim(),
					petName: studio.config.petName,
					states
				})
			});
			const payload = (await response.json()) as {
				ok: boolean;
				error?: string;
				partial?: boolean;
				pets?: Partial<Record<HypeState, { dataUrl: string; mime: string }>>;
				errors?: Partial<Record<HypeState, string>>;
			};
			if (!response.ok || !payload.ok || !payload.pets) {
				message =
					payload.error?.startsWith('base_failed') || payload.error === 'generation_failed'
						? 'Generation failed — check GEMINI_API_KEY / image model access'
						: (payload.error ?? `Failed (${response.status})`);
				return;
			}
			for (const state of HYPE_STATES) {
				const pet = payload.pets[state];
				if (pet) applyGeneratedPet(state, pet.dataUrl, pet.mime);
			}
			const failed = Object.keys(payload.errors ?? {}).length;
			message = payload.partial
				? `Applied with ${failed} state(s) failed — retry those`
				: 'Applied animated pets — save settings when ready';
		} catch {
			message = 'Network error — try again';
		} finally {
			busy = false;
		}
	}
</script>

<section class="dash-card pet-generate" aria-label="Generate pets with Gemini">
	<h2>Generate with Gemini</h2>
	<p class="dash-muted">
		One base character → edited into each hype pose → 4-frame animated loops (GIF).
	</p>
	<div class="field">
		<label for="pet-gen-style">Character style</label>
		<input
			id="pet-gen-style"
			bind:value={style}
			maxlength={180}
			disabled={busy}
			placeholder="e.g. purple axolotl with neon sneakers"
		/>
	</div>
	<div class="field">
		<label for="pet-gen-scope">Generate</label>
		<select id="pet-gen-scope" bind:value={scope} disabled={busy}>
			<option value="all">All 4 states</option>
			{#each HYPE_STATES as state (state)}
				<option value={state}>{state}</option>
			{/each}
		</select>
	</div>
	<div class="dash-actions">
		<button type="button" class="primary" disabled={busy || !style.trim()} onclick={generate}>
			{busy ? 'Generating…' : 'Generate pets'}
		</button>
	</div>
	{#if message}
		<p class="dash-muted" role="status">{message}</p>
	{/if}
</section>
