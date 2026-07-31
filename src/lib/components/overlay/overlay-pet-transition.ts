/** Crossfade duration when overlay pet state changes. */
export const PET_CROSSFADE_MS = 450;

export function crossfadeMix(elapsedMs: number, durationMs = PET_CROSSFADE_MS): number {
	return Math.min(1, Math.max(0, elapsedMs / durationMs));
}
