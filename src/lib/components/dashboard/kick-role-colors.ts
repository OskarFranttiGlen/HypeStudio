/** Kick chat role accent colors for settings weight sliders. */
export const KICK_ROLE_COLORS = {
	broadcaster: '#53fc18',
	moderator: '#00e701',
	vip: '#00d4ff',
	subscriber: '#c084fc',
	viewer: '#8b949e'
} as const;

export type KickRoleColorKey = keyof typeof KICK_ROLE_COLORS;

export function kickRoleColor(role: KickRoleColorKey): string {
	return KICK_ROLE_COLORS[role];
}
