# Kick OAuth 2.1 Integration

## Provider

KICK OAuth 2.1 (custom provider — not a standard OIDC). Docs: KICK developer portal (URL TBD on launch).

## Flow

**Authorization Code with PKCE** — chosen over implicit/client-credentials because:
- Streamers are end-users (need user-context tokens).
- PKCE removes the need to ship a client secret in the browser.
- 2.1 mandates PKCE for public clients.

## Endpoints (placeholders — fill from KICK dev docs)

| Purpose          | URL                              |
|------------------|----------------------------------|
| Authorize        | `https://kick.com/oauth/authorize`|
| Token            | `https://kick.com/oauth/token`   |
| Userinfo / Me    | `https://kick.com/api/v2/user`    |

> ⚠️ Verify all URLs against current KICK developer docs before implementation.

## Scopes

- `user:read` — read user identity (username, id, avatar)
- `channel:read` — read channel metadata
- `chat:read` — receive chat messages (via webhook subscription)
- `analytics:read` — read stream analytics (for VOD timestamp linking)

## Routes

| Route              | Purpose                                              |
|--------------------|------------------------------------------------------|
| `/auth/login`      | Redirects to KICK authorize URL with PKCE challenge  |
| `/auth/callback`   | Receives `code`, exchanges for tokens, sets session  |
| `/auth/logout`     | Destroys server session, revokes KICK token         |
| `/auth/refresh`    | Refreshes access token if expired (server-side)      |

## PKCE

- `code_verifier`: 64-char cryptographically random string (Web Crypto API).
- `code_challenge`: `base64url(sha256(code_verifier))`.
- `code_challenge_method`: `S256`.

## Session Storage

- Server-side session table `auth_sessions`:
  ```sql
  CREATE TABLE auth_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kick_user_id text NOT NULL,
    access_token text NOT NULL,         -- encrypted at rest
    refresh_token text NOT NULL,        -- encrypted at rest
    expires_at timestamptz NOT NULL,
    created_at timestamptz DEFAULT now(),
    last_seen_at timestamptz DEFAULT now()
  );
  ```
- Browser: HTTP-only, Secure, SameSite=Lax cookie containing only the session `id` (signed).
- Token encryption: AES-256-GCM with key from `AUTH_ENCRYPTION_KEY` env var.

## Hooks

- `hooks.server.ts`: on every request, look up session by cookie → attach `event.locals.user`. Refresh access token if `expires_at - now() < 60s`.

## Webhook Subscription

After first successful auth, register KICK chat webhook for the channel:
- POST to KICK webhook subscription endpoint with channel_id + callback URL (`/api/webhooks/kick/chat`).
- Store subscription id in `channels` table for later cleanup on logout.

## Token Revocation

On logout:
1. POST to KICK token revocation endpoint with `refresh_token`.
2. Delete `auth_sessions` row.
3. Clear cookie.

## Error Handling

| Error                          | Action                                            |
|--------------------------------|---------------------------------------------------|
| `invalid_grant` on callback    | Redirect to `/auth/login?error=invalid_grant`     |
| Token refresh fails            | Force re-auth; clear session                      |
| KICK returns 401 on userinfo   | Force re-auth                                     |
| PKCE mismatch                  | Reject, log to `security_events`                  |
| State mismatch                 | Reject, log to `security_events`                  |

## State Parameter

Random 32-char string stored in signed cookie before redirect; verified on callback to prevent CSRF.
