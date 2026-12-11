> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# Draft Protocol Specification

> Draft specification for AgentOnboard discovery (auth.md), RS256 Agent Identity Tokens, JWKS verification, and rejection codes.

> \[!NOTE]
>
> **Draft Specification (v0.1)**
>
> This document specifies the AgentOnboard identity and sign-in protocol for AI Agents, MCP Clients, and Relying Parties.

## 1. Overview

AgentOnboard lets an AI Agent authenticate to a Relying Party on a User's behalf over HTTPS without sharing passwords or pausing for per-domain browser OAuth consent.

The protocol separates **identity** from **authorization**:

1. **Discovery:** The AI Agent fetches `/auth.md` or `/.well-known/auth.md` from the Relying Party to learn its Domain, endpoints, and rejection rules.
2. **Token Minting:** The AI Agent calls `get_token(domain)` on the User's MCP Client (or `POST /api/v1/token/exchange`), exchanging the User's API Key for a short-lived `RS256` Agent Identity Token scoped to that single Domain.
3. **Local Verification:** The Relying Party verifies the `RS256` signature locally against AgentOnboard's public JWKS (`/.well-known/jwks.json`), checks claims, and resolves the verified `email` to an App Account.

***

## 2. Terminology

| Term                     | Definition                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **User**                 | A person who holds an AgentOnboard account and authorizes AI Agents to act on their behalf.                                                              |
| **AI Agent**             | An autonomous software agent acting on a User's behalf to discover and call Relying Parties.                                                             |
| **MCP Client**           | The host application or transport layer that holds the User's API Key and exposes `get_token` and `whoami` to an AI Agent.                               |
| **Relying Party**        | An external website, app, or API that verifies Agent Identity Tokens to identify the User behind a request.                                              |
| **Agent Identity Token** | A short-lived (`300s`), Domain-scoped `RS256` JWT proving which User an AI Agent represents for a single Relying Party.                                  |
| **API Key**              | A long-lived secret (`aon_live_...`) configured in the MCP Client to mint Agent Identity Tokens. Never sent to Relying Parties.                          |
| **Signing Key**          | An asymmetric RSA key pair (`>= 2048` bits) controlled by AgentOnboard. Private keys sign tokens; public keys are published at `/.well-known/jwks.json`. |
| **Domain**               | The normalized lowercase hostname identifying a Relying Party (such as `notes.com`), carried in the `aud` claim.                                         |
| **App Account**          | A User's local account record inside a Relying Party, matched or created from the verified `email` claim.                                                |
| **auth.md**              | A public Markdown discovery file hosted by a Relying Party advertising its Domain, endpoints, and rejection rules.                                       |

***

## 3. Discovery (`auth.md`)

Relying Parties advertise support by serving identical UTF-8 Markdown over HTTPS with `200 OK`, no authentication, and no cross-host redirects at both:

- `https://<domain>/auth.md`
- `https://<domain>/.well-known/auth.md`

### Required sections

An `auth.md` file MUST include three sections in order:

1. **`## Audience`** — The exact normalized Domain hostname to pass to `get_token(domain)` and the `Authorization: Bearer <token>` header requirement.
2. **`## Endpoints`** — Either inline `### <METHOD> <path>` blocks (best for small APIs) or a link to a public **OpenAPI Spec** (`openapi.json` / `openapi.yaml`) or **UTCP Manual** (`utcp.json`, `/utcp`, or `/.well-known/utcp`). Any linked spec MUST return `200 OK` over HTTPS without authentication and serve endpoints under the same Relying Party service.
3. **`## When a request is rejected`** — A mapping of `401`, `403 ACCOUNT_REQUIRED`, and `500` responses to the exact next action (`get_token` retry, `POST /api/signup` with request/response shape when supported, or User browser connect URL).

### Domain normalization

When minting or verifying tokens, Domains are normalized as follows:

- Lowercase the hostname.
- Strip scheme (`https://`), path, query, and fragment.
- Strip port numbers, **except** on `localhost` (where the port is preserved, such as `localhost:3000`).

***

## 4. Token Minting (`get_token` & Token Exchange)

### Remote MCP (`get_token`)

The MCP Client connects to `https://agentonboard.xyz/api/mcp` (Streamable HTTP / SSE) using `Authorization: Bearer aon_live_<key>`.

**Tool input:**

```json theme={null}
{
  "domain": "notes.com"
}
```

**Tool output:**

```json theme={null}
{
  "token": "<RS256_JWT>",
  "token_type": "Bearer",
  "expires_in": 300,
  "expires_at": 1740000300,
  "domain": "notes.com"
}
```

### REST Endpoint (`POST /api/v1/token/exchange`)

Non-MCP clients and scripts MAY mint tokens directly via HTTPS:

```http theme={null}
POST https://agentonboard.xyz/api/v1/token/exchange
Authorization: Bearer aon_live_<key>
Content-Type: application/json

{ "domain": "notes.com" }
```

The AI Agent sends the returned token to the Relying Party on each request:

```http theme={null}
Authorization: Bearer <token>
```

***

## 5. Agent Identity Token Format (RS256 JWT)

Every Agent Identity Token is a 3-part JWS signed with `RS256`.

### Header

```json theme={null}
{
  "alg": "RS256",
  "typ": "JWT",
  "kid": "aon_2026_v1"
}
```

- `alg` MUST be `"RS256"`.
- `kid` MUST be present and match an active Signing Key in the JWKS.

### Claims

```json theme={null}
{
  "iss": "https://agentonboard.xyz",
  "sub": "ada@example.com",
  "aud": "notes.com",
  "email": "ada@example.com",
  "iat": 1740000000,
  "exp": 1740000300,
  "jti": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
}
```

| Claim   | Type     | Requirement                                                                           |
| ------- | -------- | ------------------------------------------------------------------------------------- |
| `iss`   | `string` | MUST equal the configured issuer (`https://agentonboard.xyz` in production).          |
| `sub`   | `string` | MUST be non-empty; set to the User's verified email address.                          |
| `aud`   | `string` | MUST equal the Relying Party's normalized Domain by exact string equality.            |
| `email` | `string` | MUST be non-empty; the User's verified email address at AgentOnboard.                 |
| `iat`   | `number` | Issued-at Unix timestamp in seconds.                                                  |
| `exp`   | `number` | Expiration Unix timestamp in seconds (account-configured lifetime of 1 or 5 minutes). |
| `jti`   | `string` | Unique token identifier for audit correlation.                                        |

***

## 6. JWKS Verification Rules

Relying Parties verify tokens locally using public keys fetched from `https://agentonboard.xyz/.well-known/jwks.json`.

A compliant verifier MUST enforce all of the following:

1. **Pinned algorithm:** Accept `RS256` only. Reject `alg: none`, `HS256`, or any other algorithm as `INVALID_SIGNATURE`.
2. **Minimum key strength:** Reject RSA public keys smaller than `2048` bits and reject JWKS documents with duplicate `kid` values (`KEY_SOURCE_UNAVAILABLE`).
3. **Exact Domain match:** Compare `aud` to the normalized `audience` by exact string equality. Prefix, suffix, or wildcard matching is forbidden (`AUDIENCE_MISMATCH`).
4. **Issuer check:** Verify `iss` matches the expected issuer (`ISSUER_MISMATCH`).
5. **Expiration check:** Enforce `exp` with a bounded clock-skew tolerance (default `5` seconds) (`EXPIRED`).
6. **Required claims & `kid`:** Require `kid` in the header and `exp`, `jti`, `sub`, and `email` in the payload (`UNKNOWN_KEY`, `MALFORMED_TOKEN`, `MISSING_EMAIL`).
7. **Key caching & rotation:** Cache the validated JWKS for up to `1 hour`. On an unknown `kid`, allow at most one refetch per `30 seconds`. If a refresh fails, fall back to the last validated key set; only a cold cache with a failing fetch returns `KEY_SOURCE_UNAVAILABLE`.

***

## 7. Rejection & Status Codes

Relying Parties MUST return structured JSON errors `{ "code": "...", "error": "..." }` so AI Agents can follow `auth.md` without guessing.

### `401 Unauthorized` — Token or key failure

Returned for: `EXPIRED`, `INVALID_SIGNATURE`, `AUDIENCE_MISMATCH`, `ISSUER_MISMATCH`, `MALFORMED_TOKEN`, `UNKNOWN_KEY`, `KEY_SOURCE_UNAVAILABLE`, `MISSING_EMAIL`.

- **Agent behavior:** Call `get_token` for the Domain once to obtain a fresh token and retry the request **once**. If it still returns `401`, stop and report the failure to the User.

### `403 Forbidden` (`ACCOUNT_REQUIRED`) — Valid identity, no App Account

Returned when the token signature and claims are valid, and the Relying Party's `resolveAccount({ email })` finds no matching App Account.

- **Agent behavior:** Do NOT re-mint tokens in a loop. Follow the `403 ACCOUNT_REQUIRED` rule in `auth.md`:
  - **Explicit signup enabled:** Call the documented signup endpoint (such as `POST /api/signup`) with the same token, then retry the original request once.
  - **Existing accounts only:** Ask the User to connect or create their App Account at the documented browser URL, then retry once.

### `500 Internal Server Error`

Returned for `RESOLVER_ERROR` (account lookup threw) or `CONFIG_ERROR` (invalid verifier configuration).

- **Agent behavior:** Retry after a short delay with the same token for `RESOLVER_ERROR`, or stop and surface the error if it persists.

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
