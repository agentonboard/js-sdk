> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# Security & Trust Model

> Blast radius, zero-consent model, RS256 JWKS verification checks, key custody, and shared responsibility.

This page explains what AgentOnboard verification guarantees, what it does not guarantee, and where your application's own access gate begins.

***

## Blast radius and zero-consent model

AgentOnboard has no per-service OAuth consent screen. A User authorizes their MCP Client once by creating an API Key. After that, an AI Agent on that machine can mint a short-lived Agent Identity Token for any Domain without stopping to ask again.

The consequence is fundamental:

> **Any AgentOnboard User can present a valid, signed token to your app whether or not they have ever used your app before.**

The token proves that the caller holds an AgentOnboard account with a verified email address. It does **not** grant access to your service. Your `resolveAccount({ email })` lookup is the access gate:

- **Reject unknown users (default):** `verifyAgentAccount` / `requireAgentAccount` returns `403 ACCOUNT_REQUIRED` when `resolveAccount` returns `null` or `undefined`. Use this when only existing customers should have access.
- **Explicit agent signup (opt-in):** `createAgentAccount` creates an App Account and lives in a separate function on a single `POST /api/signup` handler—never as a silent flag on regular routes. Accepting unknown emails exposes a public signup surface, so apply your normal rate limits and abuse checks there.

***

## What a verified email proves

A verified `email` claim means the inbox was verified **at AgentOnboard**. It does not mean the person is your customer, is not banned, or has consented to anything inside your app.

There is no `email_verified` claim in the token because a constant `true` set at signing time adds no evidence. Deny-by-default still holds underneath: forged, expired, or misaddressed tokens are always rejected before `resolveAccount` runs.

***

## What verification checks

Every failure returns `{ ok: false, code, error }`. There is no path in which an error yields a pass.

| Check                       | Enforcement                                                                                                                                                                                                                                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Algorithm**               | `RS256` only (RSA `>= 2048` bits, SHA-256). The verifier pins the algorithm and ignores the token header's `alg` choice, rejecting `alg: none` and `HS256` key-confusion attempts as `INVALID_SIGNATURE`.                                                                                                                             |
| **Domain (`aud`)**          | Exact string equality against your normalized `audience` hostname, never prefix or suffix matching. `notes.com.evil.com` never matches `notes.com` (`AUDIENCE_MISMATCH`). Normalization strips scheme, path, and port (keeping port only on `localhost`).                                                                             |
| **Lifetime (`exp`)**        | Account settings select 1 or 5 minutes. The SDK allows 5 seconds of clock skew by default.                                                                                                                                                                                                                                            |
| **Required claims & `kid`** | `exp`, `jti`, `sub`, and `email` must all be present and non-empty. A `kid` header is required so tokens are never matched against arbitrary keys.                                                                                                                                                                                    |
| **Replay & `jti`**          | `jti` is a correlation ID for your audit logs, not a single-use nonce. A live token presented twice before it expires verifies both times. Treat tokens as bearer credentials: HTTPS only, never logged.                                                                                                                              |
| **JWKS retrieval**          | Public keys from `/.well-known/jwks.json` are cached for up to 1 hour. Keys are shape-checked (`>= 2048`-bit RSA, unique `kid`) before caching. Unknown `kid` triggers at most one refetch per 30 seconds; failed fetches fall back to the last valid set. Only a cold process with a failing fetch returns `KEY_SOURCE_UNAVAILABLE`. |

***

## Key and secret custody

- **Signing Keys:** Private RSA keys never leave AgentOnboard's signing service and are never included in client bundles. Public halves are served at `https://agentonboard.xyz/.well-known/jwks.json`.
- **API Keys (`aon_live_...`):** Shown once at creation and stored as a salted hash. The raw key lives in the User's MCP Client configuration and is read only by the AgentOnboard Remote MCP server (`https://agentonboard.xyz/api/mcp`) or `/api/v1/token/exchange`. It is never sent to Relying Parties.
- **Revocation:** Revoking an API Key blocks future token minting immediately across all devices. Already-issued tokens remain valid until they expire (at most 5 minutes). Retiring a Signing Key from the JWKS stops verification immediately with `UNKNOWN_KEY`.

***

## Verification cost and availability

Verification runs locally in your process with no per-request callback to AgentOnboard and no database lookup on our side.

- `@agentonboard/sdk` has one runtime dependency (`jose`) and uses no Node.js builtins (`node:http`, `node:net`), running on Node.js, Bun, Deno, and Cloudflare Workers.
- Verification results are never cached, so expired or retired tokens cannot keep passing.
- If `/.well-known/jwks.json` is temporarily unreachable, warm processes serve from their last validated cache with no rejection; cold processes fail with `KEY_SOURCE_UNAVAILABLE` after the fetch timeout.

***

## What AgentOnboard does not have

To keep security reviews factual: AgentOnboard currently has no SOC 2 or ISO 27001 certification, no third-party penetration test, no bug bounty program, and no server-side audit log of Relying Party requests. Because verification is local, raw tokens and `Authorization` headers never reach AgentOnboard when an agent calls your API. Keep your own per-request logs using `result.code` and `result.jti`.

***

## Shared responsibility

AgentOnboard holds the Signing Key, token signing, and the verified email. Your application holds the App Account, the plan, the ban list, and the authorization decision.

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
