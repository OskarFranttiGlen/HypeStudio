import { untrack } from 'svelte';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { hypeSpikeToastText } from '$lib/overlay/hype-spike';

export const HYPE_TOAST_DISMISS_MS = 2500;

/** Watches hype state and surfaces a brief toast on upward tier jumps. */
export function createHypeSpikeToast(
	targetState: () => HypeState,
	dismissMs = HYPE_TOAST_DISMISS_MS
): { readonly toastText: string | null } {
	let toastText = $state<string | null>(null);
	let prevState = $state<HypeState | null>(null);
	let timer: ReturnType<typeof setTimeout> | null = null;

	const clearTimer = (): void => {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	};

	$effect(() => {
		const next = targetState();
		const previous = untrack(() => prevState);

		if (previous === null) {
			prevState = next;
			return;
		}

		const text = hypeSpikeToastText(previous, next);
		if (text) {
			toastText = text;
			clearTimer();
			timer = setTimeout(() => {
				toastText = null;
				timer = null;
			}, dismissMs);
		}

		prevState = next;

		return clearTimer;
	});

	return {
		get toastText() {
			return toastText;
		}
	};
}
