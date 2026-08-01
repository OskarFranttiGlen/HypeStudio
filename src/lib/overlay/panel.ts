/** Individual OBS browser-source panels (Overview cards). */

export const OVERLAY_PANEL_IDS = ['hype', 'sentiment', 'action', 'drop'] as const;

export type OverlayPanelId = (typeof OVERLAY_PANEL_IDS)[number];

export interface OverlayPanelMeta {
	id: OverlayPanelId;
	label: string;
	detail: string;
	/** Suggested OBS browser source size. */
	size: { width: number; height: number };
}

export const OVERLAY_PANELS: readonly OverlayPanelMeta[] = [
	{
		id: 'hype',
		label: 'Hype status',
		detail: 'Score, state, sparkline, and meter.',
		size: { width: 480, height: 280 }
	},
	{
		id: 'sentiment',
		label: 'Audience sentiment',
		detail: 'Sentiment snapshot for the current hype band.',
		size: { width: 420, height: 220 }
	},
	{
		id: 'action',
		label: 'Suggested action',
		detail: 'AI insight plus coaching actions for the current beat.',
		size: { width: 420, height: 280 }
	},
	{
		id: 'drop',
		label: 'Exclusive drop',
		detail: 'Hyped/Feral exclusive drop status and winners.',
		size: { width: 420, height: 280 }
	}
] as const;

export function isOverlayPanelId(value: string): value is OverlayPanelId {
	return (OVERLAY_PANEL_IDS as readonly string[]).includes(value);
}

export function overlayPanelMeta(id: OverlayPanelId): OverlayPanelMeta {
	const meta = OVERLAY_PANELS.find((panel) => panel.id === id);
	if (!meta) throw new Error(`Unknown overlay panel: ${id}`);
	return meta;
}

/** Stable OBS URL for one Overview card panel. */
export function buildOverlayPanelUrl(
	baseUrl: string,
	userId: string,
	panel: OverlayPanelId
): string {
	const origin = baseUrl.replace(/\/$/, '');
	return `${origin}/overlay/${userId}/panel/${panel}`;
}
