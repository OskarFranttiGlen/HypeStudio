export const OBS_BROWSER_SOURCE_SIZE = { width: 800, height: 800 } as const;

export type ObsChecklistItemId = 'copy-url' | 'browser-size' | 'refresh-cache' | 'obs-source-tips';

export interface ObsChecklistItem {
	id: ObsChecklistItemId;
	title: string;
	detail: string;
	complete: boolean;
}

export interface ObsChecklistInput {
	urlCopied: boolean;
	hasOverlayUrl: boolean;
}

export function formatBrowserSourceSize(
	size: { width: number; height: number } = OBS_BROWSER_SOURCE_SIZE
): string {
	return `${size.width}×${size.height}`;
}

export function buildObsSetupChecklist(input: ObsChecklistInput): ObsChecklistItem[] {
	const { urlCopied, hasOverlayUrl } = input;
	const browserSize = formatBrowserSourceSize(OBS_BROWSER_SOURCE_SIZE);

	return [
		{
			id: 'copy-url',
			title: 'Copy overlay URL',
			detail: hasOverlayUrl
				? 'Paste into OBS → Sources → Browser.'
				: 'Sign in to generate your stable overlay link.',
			complete: urlCopied && hasOverlayUrl
		},
		{
			id: 'browser-size',
			title: `Set Browser Source to ${browserSize}`,
			detail:
				'Square canvas fits the corner pet and hype bar — drag the source to your chosen corner.',
			complete: false
		},
		{
			id: 'refresh-cache',
			title: 'Refresh cache after deploys',
			detail:
				'Right-click the source → Refresh cache of current page so OBS loads the latest bundle.',
			complete: false
		},
		{
			id: 'obs-source-tips',
			title: 'Transparent background & visibility',
			detail:
				'Enable custom CSS transparent background. Leave Shutdown source when not visible off; turn Refresh browser when scene becomes active on if you switch scenes often.',
			complete: false
		}
	];
}
