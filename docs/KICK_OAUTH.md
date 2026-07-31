# Kick OAuth 2.1 Integration

## Provider

KICK OAuth 2.1 (custom provider — not standard OIDC). OAuth host: **id.kick.com**. API host: **api.kick.com**.

## Supabase custom provider (`custom:kick`)

Configure in Supabase Dashboard → Auth → Providers → Custom Providers.

| Field             | Value                                                |
| ----------------- | ---------------------------------------------------- |
| Identifier        | `custom:kick`                                        |
| Authorization URL | `https://id.kick.com/oauth/authorize`                |
| Token URL         | `https://id.kick.com/oauth/token`                    |
| **UserInfo URL**  | `https://YOUR-PUBLIC-APP-URL/api/auth/kick/userinfo` |
| PKCE              | Enabled                                              |
| Email optional    | Enabled (Kick may omit email)                        |
| Scopes            | `user:read channel:read chat:read events:subscribe`  |

### Why the userinfo proxy?

Kick has no OIDC userinfo endpoint. Supabase requires a `sub` claim during token exchange. Without it you get:

`error=server_error&error_description=error+missing+provider+id`

Our app exposes **`GET /api/auth/kick/userinfo`**, which:

1. Accepts `Authorization: Bearer <access_token>` (called by Supabase Auth)
2. Fetches `GET https://api.kick.com/public/v1/users`
3. Returns OIDC-shaped JSON with `sub` = Kick `user_id`
4. **Does not forward Kick email** — Kick often returns unverified addresses, which blocks OAuth when Supabase Confirm email is enabled

### Post-OAuth email collection

After Kick sign-in, users without a confirmed email are sent to **`/auth/email`** to enter one. Supabase sends a confirmation link; dashboard access requires a confirmed email.

Keep **Allow users without email** enabled on the custom provider and **Confirm email** enabled under Email auth so collected addresses are verified.

### Local development

Supabase (hosted) must reach your userinfo URL over the public internet. `localhost` will not work.

1. Run the app: `npm run dev`
2. Expose with Cloudflare Tunnel or ngrok, e.g. `https://abc.trycloudflare.com`
3. Set Supabase UserInfo URL to `https://abc.trycloudflare.com/api/auth/kick/userinfo`
4. Add the tunnel origin to Supabase Auth → URL config redirect allowlist if needed

Kick developer portal redirect URI remains the Supabase callback:

`https://YOUR-PROJECT.supabase.co/auth/v1/callback`

## Scopes

- `user:read` — user identity
- `channel:read` — channel metadata
- `chat:read` — chat via webhooks
- `events:subscribe` — webhook subscriptions

## App routes

| Route                     | Purpose                            |
| ------------------------- | ---------------------------------- |
| `/`                       | Sign in with Kick                  |
| `/auth/callback`          | Exchange code, provision channel   |
| `/auth/email`             | Collect + confirm email post-OAuth |
| `/auth/logout`            | Sign out                           |
| `/api/auth/kick/userinfo` | Supabase userinfo shim (public)    |

## Error: missing provider id

1. UserInfo URL in Supabase must point to `/api/auth/kick/userinfo` (not `api.kick.com/public/v1/users`)
2. URL must be publicly reachable from Supabase servers
3. Authorization/token URLs must use `id.kick.com`, not `kick.com`
