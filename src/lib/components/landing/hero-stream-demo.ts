import type { HypeState } from '$lib/components/dashboard/studio-config';

export const LANDING_DEMO_STATES: readonly HypeState[] = [
	'idle',
	'active',
	'hyped',
	'feral'
] as const;

/** Duration of pet crossfade (ms) — keep CSS transition in sync. */
export const PET_CROSSFADE_MS = 700;

export interface PetCrossfadeLayer {
	id: number;
	state: HypeState;
	src: string;
	visible: boolean;
}

export function nextLandingDemoState(current: HypeState): HypeState {
	const index = LANDING_DEMO_STATES.indexOf(current);
	if (index < 0) return 'hyped';
	return LANDING_DEMO_STATES[(index + 1) % LANDING_DEMO_STATES.length] ?? 'hyped';
}

export function createPetCrossfadeLayer(
	state: HypeState,
	src: string,
	id: number,
	visible: boolean
): PetCrossfadeLayer {
	return { id, state, src, visible };
}

export function beginPetCrossfade(
	layers: PetCrossfadeLayer[],
	nextState: HypeState,
	nextSrc: string,
	nextId: number
): PetCrossfadeLayer[] {
	const outgoing = layers.map((layer) => ({ ...layer, visible: false }));
	return [...outgoing, createPetCrossfadeLayer(nextState, nextSrc, nextId, false)];
}

export function revealPetCrossfade(
	layers: PetCrossfadeLayer[],
	incomingId: number
): PetCrossfadeLayer[] {
	return layers.map((layer) =>
		layer.id === incomingId ? { ...layer, visible: true } : layer
	);
}

export function finishPetCrossfade(
	layers: PetCrossfadeLayer[],
	outgoingId: number
): PetCrossfadeLayer[] {
	return layers.filter((layer) => layer.id !== outgoingId);
}
