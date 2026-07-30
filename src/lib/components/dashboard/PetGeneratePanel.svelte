<script lang="ts">
	import { HYPE_STATES, type HypeState } from './studio-config';
	import { applyGeneratedPet, studio } from './studio-store.svelte';

	let style = $state('cute orange fox mascot with chunky headphones');
	let busy = $state(false);
	let message = $state('');
	let tone = $state<'idle' | 'busy' | 'ok' | 'err'>('idle');
	let scope = $state<'all' | HypeState>('all');
	let elapsed = $state(0);
	let tick: ReturnType<typeof setInterval> | undefined;

	async function generate(): Promise<void> {
		if (busy) return;
		busy = true;
		tone = 'busy';
		elapsed = 0;
		message = 'Starting… base pet, then pose edits + animation frames';
		clearInterval(tick);
		tick = setInterval(() => (elapsed += 1), 1000);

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
			const raw = await response.text();
			let payload: {
				ok?: boolean;
				error?: string;
				partial?: boolean;
				pets?: Partial<Record<HypeState, { dataUrl: string; mime: string }>>;
				errors?: Partial<Record<HypeState, string>>;
				model?: string;
			} = {};
			try {
				payload = JSON.parse(raw) as typeof payload;
			} catch {
				tone = 'err';
				message = `Server error (${response.status}): ${raw.slice(0, 160) || 'empty response'}`;
				return;
			}
			if (!response.ok || !payload.ok || !payload.pets) {
				tone = 'err';
				message =
					payload.error ??
					`Generation failed (${response.status}). Use GEMINI_IMAGE_MODEL=gemini-2.5-flash-image`;
				return;
			}
			for (const state of HYPE_STATES) {
				const pet = payload.pets[state];
				if (pet) applyGeneratedPet(state, pet.dataUrl, pet.mime);
			}
			const failed = Object.keys(payload.errors ?? {}).length;
			tone = 'ok';
			message = payload.partial
				? `Applied with ${failed} state(s) failed — retry those`
				: 'Applied animated pets — save settings when ready';
		} catch (err) {
			tone = 'err';
			message = err instanceof Error ? err.message : 'Network error — try again';
		} finally {
			clearInterval(tick);
			busy = false;
		}
	}
</script>

<section class="dash-card pet-generate" aria-label="Generate pets with Gemini" aria-busy={busy}>
	<h2>Generate with Gemini</h2>
	<p class="dash-muted">
		One base character → edited into each hype pose → 4-frame animated loops (GIF). Needs
		<code>GEMINI_IMAGE_MODEL=gemini-2.5-flash-image</code> (not Flash Lite).
	</p>
	<div class="field">
		<label for="pet-gen-style">Character style</label>
		<input id="pet-gen-style" bind:value={style} maxlength={180} disabled={busy} />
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
			{busy ? `Working… ${elapsed}s` : 'Generate pets'}
		</button>
	</div>
	{#if message}
		<p class="pet-gen-status pet-gen-status--{tone}" role="status">{message}</p>
	{/if}
</section>
