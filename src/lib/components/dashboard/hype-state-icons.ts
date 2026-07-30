import type { HypeState } from './studio-config';
import { HYPE_STATES } from './studio-config';

/** Stable icon ids for each hype state (rendered via Lucide in HypeStateIcon). */
export const hypeStateIconIds = {
	idle: 'moon',
	active: 'hand',
	hyped: 'sparkles',
	feral: 'flame'
} as const satisfies Record<HypeState, string>;

export type HypeStateIconId = (typeof hypeStateIconIds)[HypeState];

export function iconIdForHypeState(state: HypeState): HypeStateIconId {
	return hypeStateIconIds[state];
}

export function allHypeStatesHaveIconIds(): boolean {
	return HYPE_STATES.every((state) => Boolean(hypeStateIconIds[state]));
}
