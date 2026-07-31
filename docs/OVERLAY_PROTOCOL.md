# Overlay Realtime Protocol

## Endpoint

```
GET /overlay/[userId]
```

- `userId` is the streamer's Supabase auth UUID (stable per account). Copy from **Dashboard → Settings → Overlay**.
- No login wall — the URL is intended for OBS Browser Source only. Treat it like an unlisted link; rotate by using a new account only if compromised.
- Returns a transparent HTML page sized for OBS Browser Source (recommended 800×600, transparent background).

## Realtime Subscription

Client opens a Supabase Realtime channel on page load:

```ts
supabase
	.channel(`hype:${sessionId}`)
	.on(
		'postgres_changes',
		{
			event: 'UPDATE',
			schema: 'public',
			table: 'hype_states',
			filter: `session_id=eq.${sessionId}`
		},
		(payload) => {
			state.set(payload.new.state); // 'idle' | 'active' | 'hyped' | 'feral'
			score.set(payload.new.score);
		}
	)
	.subscribe();
```

Optionally subscribe to `sentiment:${sessionId}` for live summary text in a small caption (off by default — toggleable in dashboard settings).

## Payload Shape

```ts
type HypeState = 'idle' | 'active' | 'hyped' | 'feral';

interface HypeStatePayload {
	session_id: string;
	state: HypeState;
	score: number; // current weighted score
	ts: string; // ISO 8601
}
```

## Rendering Rules

- Body: `background: transparent; overflow: hidden; margin: 0;`
- Sprite anchored bottom-center by default; position configurable via query params:
  - `?pos=tl|tr|bl|br|center`
  - `?scale=1.5`
- CSS transitions between states: 200ms ease-out for sprite swap, 400ms for accessories (sunglasses, hearts, flames).
- No external network calls except Supabase Realtime. No fonts loaded (system stack).
- Target first paint < 500ms; bundle < 50kb gzipped.

## Reconnect Strategy

- On Realtime `CLOSED` / `CHANNEL_ERROR`: exponential backoff (250ms → 500ms → 1s → 2s → 5s, cap 5s).
- Show last known state during disconnect; do not fall back to `idle`.
- Log disconnect events to `console` only (no telemetry from overlay).

## Query Params (planned)

| Param     | Values                 | Default        | Notes                          |
| --------- | ---------------------- | -------------- | ------------------------------ |
| `pos`     | tl, tr, bl, br, center | bl             | Sprite anchor                  |
| `scale`   | 0.5 – 3.0              | 1.0            | Sprite scale                   |
| `bar`     | 1, 0                   | studio setting | 8-bit hype bar below the pet   |
| `caption` | true, false            | false          | Show sentiment summary caption |
| `bg`      | hex (no #)             | transparent    | For non-OBS preview use        |

## Security

- `sessionId` validated against `sessions` table on edge function side; expired/revoked sessions return 404.
- Rate-limit Realtime subscriptions per IP via Supabase project config (default 50 concurrent).
- Overlay route is `Cache-Control: no-store` to prevent stale sessionIds in OBS cache.
