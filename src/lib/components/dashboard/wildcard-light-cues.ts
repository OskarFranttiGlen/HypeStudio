import type { HypeState } from './studio-config';

/** Demo clip: streamer room reacting when smart lights flash. */
export const WILDCARD_DEMO_VIDEO_SRC = '/dashboard/wildcard/streamer-scared-lights.mp4';

export interface WildcardLightCue {
	/** Inclusive start time in seconds. */
	fromSec: number;
	state: HypeState;
}

/**
 * Idle ↔ Feral only — snaps with the main light flash window (~4.2s–8.7s).
 */
export const WILDCARD_LIGHT_CUES: readonly WildcardLightCue[] = [
	{ fromSec: 0, state: 'idle' },
	{ fromSec: 4.2, state: 'feral' },
	{ fromSec: 8.7, state: 'idle' }
];

/** Resolve hype state for a playback timestamp using cue ladder. */
export function hypeStateForVideoTime(
	timeSec: number,
	cues: readonly WildcardLightCue[] = WILDCARD_LIGHT_CUES
): HypeState {
	if (cues.length === 0) return 'idle';
	const t = Math.max(0, timeSec);
	let state: HypeState = cues[0]?.state ?? 'idle';
	for (const cue of cues) {
		if (t + 1e-6 < cue.fromSec) break;
		state = cue.state;
	}
	return state;
}
