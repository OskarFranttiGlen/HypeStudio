import type { HypeState } from './studio-config';
import type { DemoChatLine } from './demo-stream-mock';

/** Max lines kept visible while the demo chat loops. */
export const DEMO_CHAT_WINDOW_SIZE = 12;

/** Interval between chat lines — louder states drip faster. */
export function demoChatFlowIntervalMs(state: HypeState): number {
	if (state === 'feral') return 220;
	if (state === 'hyped') return 300;
	if (state === 'active') return 420;
	return 650;
}

/** Slice of source chat lines that should be visible after `visibleCount` drip steps. */
export function flowedChatLines(
	source: readonly DemoChatLine[],
	visibleCount: number
): DemoChatLine[] {
	if (visibleCount <= 0) return [];
	return source.slice(0, Math.min(visibleCount, source.length));
}

/**
 * Rolling window of chat lines that loops the source forever.
 * `tick` is the number of lines emitted so far (1-based progressive count).
 */
export function loopingChatWindow(
	source: readonly DemoChatLine[],
	tick: number,
	windowSize: number = DEMO_CHAT_WINDOW_SIZE
): DemoChatLine[] {
	if (source.length === 0 || tick <= 0) return [];
	const safeWindow = Math.max(1, windowSize);
	const start = Math.max(0, tick - safeWindow);
	const lines: DemoChatLine[] = [];
	for (let index = start; index < tick; index += 1) {
		const base = source[index % source.length];
		if (!base) continue;
		lines.push({ ...base, id: `${base.id}-t${index}` });
	}
	return lines;
}
