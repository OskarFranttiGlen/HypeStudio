export interface KickUser {
	user_id: number;
	name: string;
	email?: string;
	profile_picture?: string;
}

export interface KickChannel {
	broadcaster_user_id: number;
	slug: string;
	stream_title?: string;
	stream?: {
		is_live?: boolean;
		start_time?: string;
	};
}

export interface KickLivestream {
	id?: string;
	broadcaster_user_id?: number;
	channel?: { slug?: string };
	started_at?: string;
}

export interface KickEventSubscription {
	name?: string;
	event?: string;
	version?: number;
	subscription_id?: string;
	id?: string;
	error?: string;
}

export interface KickChatSender {
	user_id?: number;
	username?: string;
	is_broadcaster?: boolean;
	is_moderator?: boolean;
	is_vip?: boolean;
	is_subscribed?: boolean;
	identity?: {
		color?: string;
		badges?: Array<{ type?: string; text?: string }>;
	};
}

export interface KickChatMessageEvent {
	message_id?: string;
	id?: string;
	broadcaster?: { user_id?: number; channel_slug?: string };
	sender?: KickChatSender;
	content?: string;
	created_at?: string;
}

export interface KickLivestreamStatusEvent {
	broadcaster?: { user_id?: number; channel_slug?: string };
	is_live?: boolean;
	started_at?: string;
	ended_at?: string | null;
}

export interface KickApiListResponse<T> {
	data?: T[];
	message?: string;
}

export interface KickWebhookHeaders {
	eventType: string;
	eventVersion: string;
	messageId: string;
	timestamp: string;
	signature: string;
	subscriptionId?: string;
}
