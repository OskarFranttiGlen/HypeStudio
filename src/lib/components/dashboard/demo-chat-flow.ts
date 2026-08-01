import type { DemoChatLine } from './demo-stream-mock';

/** Interval between chat lines in the demo stream. Faster for hyped/feral. */
export function demoChatFlowIntervalMs(messageCount: number): number {
	if (messageCount >= 6) return 280;
	if (messageCount >= 5) return 360;
	return 480;
}

/** Slice of source chat lines that should be visible after `visibleCount` drip steps. */
export function flowedChatLines(
	source: readonly DemoChatLine[],
	visibleCount: number
): DemoChatLine[] {
	if (visibleCount <= 0) return [];
	return source.slice(0, Math.min(visibleCount, source.length));
}
