export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type HypeState = 'idle' | 'active' | 'hyped' | 'feral';

export interface Database {
	public: {
		Tables: {
			users: {
				Row: {
					kick_user_id: string;
					username: string;
					display_name: string | null;
					avatar_url: string | null;
					account_created_at: string | null;
					is_broadcaster: boolean;
					is_moderator: boolean;
					is_vip: boolean;
					subscriber_tier: number;
					is_founder: boolean;
					is_verified: boolean;
					first_seen_at: string;
					last_seen_at: string;
				};
				Insert: {
					kick_user_id: string;
					username: string;
					display_name?: string | null;
					avatar_url?: string | null;
					account_created_at?: string | null;
					is_broadcaster?: boolean;
					is_moderator?: boolean;
					is_vip?: boolean;
					subscriber_tier?: number;
					is_founder?: boolean;
					is_verified?: boolean;
					first_seen_at?: string;
					last_seen_at?: string;
				};
				Update: {
					kick_user_id?: string;
					username?: string;
					display_name?: string | null;
					avatar_url?: string | null;
					account_created_at?: string | null;
					is_broadcaster?: boolean;
					is_moderator?: boolean;
					is_vip?: boolean;
					subscriber_tier?: number;
					is_founder?: boolean;
					is_verified?: boolean;
					first_seen_at?: string;
					last_seen_at?: string;
				};
				Relationships: [];
			};
			channels: {
				Row: {
					kick_channel_id: string;
					owner_user_id: string | null;
					username: string;
					webhook_subscription_id: string | null;
					auth_user_id: string | null;
					kick_access_token: string | null;
					kick_token_expires_at: string | null;
					created_at: string;
				};
				Insert: {
					kick_channel_id: string;
					username: string;
					owner_user_id?: string | null;
					webhook_subscription_id?: string | null;
					auth_user_id?: string | null;
					kick_access_token?: string | null;
					kick_token_expires_at?: string | null;
					created_at?: string;
				};
				Update: {
					kick_channel_id?: string;
					owner_user_id?: string | null;
					username?: string;
					webhook_subscription_id?: string | null;
					auth_user_id?: string | null;
					kick_access_token?: string | null;
					kick_token_expires_at?: string | null;
					created_at?: string;
				};
				Relationships: [];
			};
			sessions: {
				Row: {
					id: string;
					channel_id: string;
					overlay_session_id: string;
					started_at: string;
					ended_at: string | null;
					vod_url: string | null;
					created_at: string;
				};
				Insert: {
					channel_id: string;
					started_at: string;
					id?: string;
					overlay_session_id?: string;
					ended_at?: string | null;
					vod_url?: string | null;
					created_at?: string;
				};
				Update: {
					id?: string;
					channel_id?: string;
					overlay_session_id?: string;
					started_at?: string;
					ended_at?: string | null;
					vod_url?: string | null;
					created_at?: string;
				};
				Relationships: [];
			};
			messages: {
				Row: {
					id: number;
					session_id: string;
					kick_message_id: string | null;
					author_user_id: string;
					content: string;
					created_at: string;
					raw: Json;
				};
				Insert: {
					session_id: string;
					author_user_id: string;
					content: string;
					created_at: string;
					raw: Json;
					id?: number;
					kick_message_id?: string | null;
				};
				Update: {
					id?: number;
					session_id?: string;
					kick_message_id?: string | null;
					author_user_id?: string;
					content?: string;
					created_at?: string;
					raw?: Json;
				};
				Relationships: [];
			};
			hype_scores: {
				Row: {
					id: number;
					session_id: string;
					score: number;
					state: HypeState;
					sampled_at: string;
				};
				Insert: {
					session_id: string;
					score: number;
					state: HypeState;
					id?: number;
					sampled_at?: string;
				};
				Update: {
					id?: number;
					session_id?: string;
					score?: number;
					state?: HypeState;
					sampled_at?: string;
				};
				Relationships: [];
			};
			hype_states: {
				Row: {
					session_id: string;
					state: HypeState;
					score: number;
					last_spike_at: string | null;
					simulated_until: string | null;
					updated_at: string;
				};
				Insert: {
					session_id: string;
					state: HypeState;
					score?: number;
					last_spike_at?: string | null;
					simulated_until?: string | null;
					updated_at?: string;
				};
				Update: {
					session_id?: string;
					state?: HypeState;
					score?: number;
					last_spike_at?: string | null;
					simulated_until?: string | null;
					updated_at?: string;
				};
				Relationships: [];
			};
			studio_settings: {
				Row: {
					auth_user_id: string;
					config: Json;
					updated_at: string;
				};
				Insert: {
					auth_user_id: string;
					config?: Json;
					updated_at?: string;
				};
				Update: {
					auth_user_id?: string;
					config?: Json;
					updated_at?: string;
				};
				Relationships: [];
			};
			hype_config: {
				Row: {
					session_id: string;
					window_seconds: number;
					t1: number;
					t2: number;
					t3: number;
					caption_enabled: boolean;
					updated_at: string;
				};
				Insert: {
					session_id: string;
					window_seconds?: number;
					t1?: number;
					t2?: number;
					t3?: number;
					caption_enabled?: boolean;
					updated_at?: string;
				};
				Update: {
					session_id?: string;
					window_seconds?: number;
					t1?: number;
					t2?: number;
					t3?: number;
					caption_enabled?: boolean;
					updated_at?: string;
				};
				Relationships: [];
			};
			sentiment_summaries: {
				Row: {
					id: string;
					session_id: string;
					summary: string;
					suggested_action: string | null;
					sentiment: string;
					topics: string[];
					confidence: number | null;
					input_tokens: number | null;
					output_tokens: number | null;
					state: string | null;
					hype_score: number | null;
					created_at: string;
				};
				Insert: {
					session_id: string;
					summary: string;
					suggested_action?: string | null;
					sentiment: string;
					topics?: string[];
					confidence?: number | null;
					input_tokens?: number | null;
					output_tokens?: number | null;
					state?: string | null;
					hype_score?: number | null;
					id?: string;
					created_at?: string;
				};
				Update: {
					id?: string;
					session_id?: string;
					summary?: string;
					suggested_action?: string | null;
					sentiment?: string;
					topics?: string[];
					confidence?: number | null;
					input_tokens?: number | null;
					output_tokens?: number | null;
					state?: string | null;
					hype_score?: number | null;
					created_at?: string;
				};
				Relationships: [];
			};
			sentiment_errors: {
				Row: {
					id: string;
					session_id: string | null;
					raw_response: string | null;
					error: string | null;
					created_at: string | null;
				};
				Insert: {
					session_id?: string | null;
					raw_response?: string | null;
					error?: string | null;
					id?: string;
					created_at?: string | null;
				};
				Update: {
					id?: string;
					session_id?: string | null;
					raw_response?: string | null;
					error?: string | null;
					created_at?: string | null;
				};
				Relationships: [];
			};
			security_events: {
				Row: {
					id: string;
					kind: string;
					detail: Json | null;
					ip: string | null;
					created_at: string;
				};
				Insert: {
					kind: string;
					id?: string;
					detail?: Json | null;
					ip?: string | null;
					created_at?: string;
				};
				Update: {
					id?: string;
					kind?: string;
					detail?: Json | null;
					ip?: string | null;
					created_at?: string;
				};
				Relationships: [];
			};
		};
		Views: Record<string, never>;
		Functions: Record<string, never>;
		Enums: Record<string, never>;
		CompositeTypes: Record<string, never>;
	};
}
