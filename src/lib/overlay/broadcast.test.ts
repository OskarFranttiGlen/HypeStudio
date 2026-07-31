import { describe, expect, it, vi } from 'vitest';
import { publishOverlayHype } from './broadcast';

describe('publishOverlayHype', () => {
	it('no-ops when BroadcastChannel unavailable', () => {
		vi.stubGlobal('BroadcastChannel', undefined);
		expect(() => publishOverlayHype('u1', 'hyped', 42, true)).not.toThrow();
		vi.unstubAllGlobals();
	});

	it('posts hype message to overlay channel', () => {
		const postMessage = vi.fn();
		vi.stubGlobal(
			'BroadcastChannel',
			class {
				constructor(public name: string) {}
				postMessage = postMessage;
			}
		);
		publishOverlayHype('u1', 'feral', 99, true);
		expect(postMessage).toHaveBeenCalledWith({
			type: 'hype',
			userId: 'u1',
			state: 'feral',
			score: 99,
			preview: true
		});
		vi.unstubAllGlobals();
	});
});
