import type { HypeState, LevelConfig } from './studio-config';

type LevelMins = Record<HypeState, Pick<LevelConfig, 'minScore'>>;

/** Representative score that lands in the given hype band. */
export function previewScoreForState(state: HypeState, levels: LevelMins): number {
	if (state === 'idle') return 0;
	return Math.max(0, levels[state].minScore);
}

export function maxPreviewScore(levels: LevelMins, currentScore: number): number {
	return Math.max(levels.feral.minScore, currentScore, 300);
}
