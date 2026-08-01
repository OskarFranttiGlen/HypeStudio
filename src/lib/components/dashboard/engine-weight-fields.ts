import type { Component } from 'svelte';
import { Coins, Crown, Gem, MessageSquare, Star, Sword, User, Users } from '@lucide/svelte';
import { kickRoleColor } from './kick-role-colors';
import type { StudioConfig } from './studio-config';

type WeightIcon = Component<{
	size?: number;
	strokeWidth?: number;
	'aria-hidden'?: boolean | 'true';
}>;

export interface EngineWeightField<Key extends string> {
	key: Key;
	label: string;
	accent: string;
	Icon: WeightIcon;
}

export const ROLE_WEIGHT_FIELDS: EngineWeightField<keyof StudioConfig['roleWeights']>[] = [
	{
		key: 'broadcaster',
		label: 'Broadcaster',
		accent: kickRoleColor('broadcaster'),
		Icon: Crown
	},
	{
		key: 'moderator',
		label: 'Moderator',
		accent: kickRoleColor('moderator'),
		Icon: Sword
	},
	{
		key: 'vip',
		label: 'VIP',
		accent: kickRoleColor('vip'),
		Icon: Gem
	},
	{
		key: 'subscriber',
		label: 'Subscriber',
		accent: kickRoleColor('subscriber'),
		Icon: Star
	},
	{
		key: 'viewer',
		label: 'Viewer',
		accent: kickRoleColor('viewer'),
		Icon: User
	}
];

export const EVENT_WEIGHT_FIELDS: EngineWeightField<keyof StudioConfig['eventWeights']>[] = [
	{
		key: 'chat',
		label: 'Chat messages',
		accent: kickRoleColor('viewer'),
		Icon: MessageSquare
	},
	{
		key: 'subs',
		label: 'Subscriptions',
		accent: kickRoleColor('subscriber'),
		Icon: Star
	},
	{
		key: 'tips',
		label: 'Tips',
		accent: '#ffd27a',
		Icon: Coins
	},
	{
		key: 'raids',
		label: 'Raids',
		accent: kickRoleColor('vip'),
		Icon: Users
	}
];
