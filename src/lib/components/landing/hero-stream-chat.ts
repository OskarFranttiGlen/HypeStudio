export type DemoChatBadge = 'sub' | 'mod' | 'vip';

export interface DemoChatTemplate {
	username: string;
	color: string;
	text: string;
	badge?: DemoChatBadge;
}

export interface DemoChatMessage extends DemoChatTemplate {
	id: string;
}

export const LANDING_STREAM_VIDEO_SRC =
	'https://assets.mixkit.co/videos/preview/mixkit-man-playing-video-game-in-a-neon-room-32653-large.mp4';

/** Landing hero chat drip cadence — stays active in a continuous loop. */
export const LANDING_DEMO_CHAT_INTERVAL_MS = 850;

export const DEMO_CHAT_POOL: readonly DemoChatTemplate[] = [
	{ username: 'neonRider', color: '#53fc18', text: 'LETSGOOO hype' },
	{ username: 'clipHunter', color: '#ff6b6b', text: 'clip that RIGHT NOW' },
	{ username: 'feralFan', color: '#ffd166', text: 'pet is going feral lmao' },
	{ username: 'mod_bot', color: '#00e5ff', text: 'keep it spicy chat', badge: 'mod' },
	{ username: 'subQueen', color: '#e040fb', text: 'sub hype train incoming', badge: 'sub' },
	{ username: 'xKickEnjoyer', color: '#7bed9f', text: 'W stream W pet' },
	{ username: 'vipGuest', color: '#a29bfe', text: 'overlay looks clean', badge: 'vip' },
	{ username: 'chatGoblin', color: '#ff9f43', text: 'one more clip pls' },
	{ username: 'raidWave', color: '#54a0ff', text: 'hype meter about to pop' },
	{ username: 'pixelPog', color: '#53fc18', text: 'feral mode when??' },
	{ username: 'giftBomb', color: '#ff6b6b', text: 'gifted a stack just now', badge: 'sub' },
	{ username: 'hypeDesk', color: '#53fc18', text: 'chat never sleeps in here' }
] as const;

export function createDemoChatMessage(templateIndex: number, sequence: number): DemoChatMessage {
	const template = DEMO_CHAT_POOL[templateIndex % DEMO_CHAT_POOL.length] ?? DEMO_CHAT_POOL[0]!;
	return {
		username: template.username,
		color: template.color,
		text: template.text,
		...(template.badge !== undefined ? { badge: template.badge } : {}),
		id: `chat-${sequence}-${template.username}`
	};
}

export function createInitialChatMessages(count: number): DemoChatMessage[] {
	const safeCount = Math.min(Math.max(count, 1), DEMO_CHAT_POOL.length);
	return Array.from({ length: safeCount }, (_, index) => createDemoChatMessage(index, index));
}

export function pushDemoChatMessage(
	messages: DemoChatMessage[],
	templateIndex: number,
	sequence: number,
	maxMessages = 9
): DemoChatMessage[] {
	const next = [...messages, createDemoChatMessage(templateIndex, sequence)];
	return next.length > maxMessages ? next.slice(next.length - maxMessages) : next;
}

export function nextChatTemplateIndex(current: number): number {
	return (current + 1) % DEMO_CHAT_POOL.length;
}
