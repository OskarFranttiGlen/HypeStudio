import {
	createDefaultConfig,
	createDefaultPet,
	HYPE_STATES,
	petSrcFor,
	type HypeState,
	type PetSlot,
	type StudioConfig
} from '$lib/components/dashboard/studio-config';
import {
	cornerToPos,
	parseOverlayParams,
	type OverlayParams,
	type OverlayPlacement
} from '$lib/overlay/params';

export function resolvePetSlots(config: StudioConfig | null): Record<HypeState, PetSlot> {
	const base = config ?? createDefaultConfig();
	return Object.fromEntries(
		HYPE_STATES.map((state) => [state, base.levels[state].pet ?? createDefaultPet(state)])
	) as Record<HypeState, PetSlot>;
}

export function resolvePetSrc(state: HypeState, pets: Record<HypeState, PetSlot>): string {
	return petSrcFor(pets[state] ?? createDefaultPet(state));
}

export function resolveOverlayPlacement(config: StudioConfig | null): OverlayPlacement {
	const overlay = (config ?? createDefaultConfig()).overlay;
	return {
		corner: overlay.corner,
		scale: overlay.scale,
		opacity: overlay.opacity,
		hypeBar: overlay.hypeBar
	};
}

export function parseOverlayParamsWithDefaults(
	search: URLSearchParams,
	placement: OverlayPlacement | null | undefined
): OverlayParams {
	const parsed = parseOverlayParams(search);
	if (!placement) return parsed;

	return {
		pos: search.has('pos') ? parsed.pos : cornerToPos(placement.corner),
		scale: search.has('scale') ? parsed.scale : placement.scale / 100,
		opacity: search.has('opacity') ? parsed.opacity : placement.opacity / 100,
		bg: parsed.bg,
		bar: search.has('bar') ? parsed.bar : placement.hypeBar
	};
}
