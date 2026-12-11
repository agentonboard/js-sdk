> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# Publishing auth.md

> Host public /auth.md and /.well-known/auth.md discovery files so AI agents know your Domain, endpoints, and error handling rules.

When a User asks their AI Agent to interact with your app (for example, *"create a note on notes.com"*), the agent needs three facts:

1. Which **Domain** to pass to `get_token`.
2. Which **endpoints** to call and what request and response shapes they expect.
3. What to do when a request returns **`401`**, **`403`**, or **`500`**.

`auth.md` is a plain Markdown file hosted at both `https://<your-domain>/auth.md` and `https://<your-domain>/.well-known/auth.md` that gives agents all three in one GET request.

## Copy-paste agent prompt

```text theme={null}
Publish AgentOnboard discovery files (`auth.md`) in this repository.

1. Inspect the codebase to list every AgentOnboard-protected endpoint (or locate an existing public OpenAPI spec like `/openapi.json` or UTCP manual like `/utcp.json` / `/.well-known/utcp`) and check whether `POST /api/signup` exists.
2. Read https://docs.agentonboard.xyz/auth-md.md and https://docs.agentonboard.xyz/accounts.md before editing.
3. Ask me before writing files:
   - What is the production Domain hostname (must match `audience` in backend code)?
   - On `403 ACCOUNT_REQUIRED`, should agents call `POST /api/signup` or direct the User to a browser connect URL?
4. Create/serve the exact same `auth.md` content at both `/auth.md` and `/.well-known/auth.md` (with `200 OK`, `text/markdown` or `text/plain`, no auth, and no cross-host redirects). If the repo already serves an OpenAPI spec or UTCP manual, link it under `## Endpoints` instead of duplicating every route in Markdown.
5. Verify with `curl -i` against `/auth.md`, `/.well-known/auth.md`, and any linked spec URL, and run a test token via `POST https://agentonboard.xyz/api/v1/token/exchange` to confirm `403` and `200` responses match the table.
```

***

## Where to host it

Serve the same file at both paths over HTTPS with `200 OK`, no authentication, and no redirects to a different hostname:

- `https://<your-domain>/auth.md`
- `https://<your-domain>/.well-known/auth.md`

Some agents check `/auth.md` first while others check `/.well-known/auth.md` first. Publishing both paths ensures every agent runtime finds your discovery document on the first request.

In a Next.js app, place the file in both `public/auth.md` and `public/.well-known/auth.md` (or serve `public/auth.md` from a route handler at `/.well-known/auth.md/route.ts` so there is one source of truth):

**notes-api**

**public**

**.well-known**

**auth.md**

**auth.md**

**app**

**api**

**notes**

**route.ts**

**package.json**

> \[!NOTE]
>
> **Origin & how agents read `auth.md`**
>
> The `/auth.md` discovery convention was pioneered by [WorkOS (`workos.com/auth-md`)](https://workos.com/auth-md) ([`github.com/workos/auth.md`](https://github.com/workos/auth.md)). AgentOnboard uses a 3-section `auth.md` format tailored for direct short-lived JWT verification. Neither `@agentonboard/sdk` nor our server fetches this file; the **AI Agent** fetches `/auth.md` or `/.well-known/auth.md` before calling your API.

***

## Required sections

Include these three Markdown sections in order:

| Section                         | Purpose                                                                                                                                                                |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `## Audience`                   | The exact Domain hostname to pass to `get_token(domain: "<string>")` and the `Authorization: Bearer <token>` header rule.                                              |
| `## Endpoints`                  | Either inline `### <METHOD> <path>` blocks (for small APIs) or a link to your public OpenAPI spec (`openapi.json`) or UTCP manual (`utcp.json` / `/.well-known/utcp`). |
| `## When a request is rejected` | A table mapping `401`, `403 ACCOUNT_REQUIRED`, and `500` to exact next actions—including `POST /api/signup` details if enabled, or a browser connect URL.              |

### Matching `## Audience` with your backend code

The hostname in `## Audience` must match the `audience` string you pass to `requireAgentAccount` or `verifyAgentToken` after normalization (lowercase hostname, no scheme, no path, no port except on `localhost`).

Write the bare hostname your API serves on (such as `notes.com`). If your API runs on a subdomain such as `api.notes.com`, use `api.notes.com` in both your backend code and `https://api.notes.com/auth.md`.

***

## Complete copy-paste templates

Choose the template that matches how your service handles unknown emails (see [Accounts & Agent Signup](accounts.md)). For APIs with more than a few routes, use the **Link OpenAPI / UTCP Spec** tab so endpoints stay in sync with your codebase automatically.

> \[tab] Link OpenAPI / UTCP Spec (Recommended for APIs)
>
> Use this template when your backend serves an OpenAPI spec (`openapi.json`) or UTCP manual (`utcp.json` / `/.well-known/utcp`). Keep whichever spec line you serve, and pick the `403 ACCOUNT_REQUIRED` row matching your signup policy:
>
> ```markdown title="public/auth.md" theme={null}
> # Notes API
>
> Accepts AgentOnboard Bearer tokens.
>
> ## Audience
>
> `notes.com` — call `get_token(domain: "notes.com")` and send `Authorization: Bearer <token>` on all protected routes.
>
> ## Endpoints
>
> Fetch the API spec for exact routes, methods, and JSON schemas before calling (filter by path or tag if the spec is large):
> - OpenAPI Spec: https://notes.com/openapi.json
> - UTCP Manual: https://notes.com/utcp.json
>
> ## When a request is rejected
>
> | Status | `code` | What to do |
> |---|---|---|
> | 401 | any | Token expired or rejected. Call `get_token(domain: "notes.com")` and retry **once**; on a second 401, stop and report the response body. |
> | 403 | `ACCOUNT_REQUIRED` | Valid token, no local account. Call `POST /api/signup` (empty body, same Bearer token; expects `201`), then retry the original request **once** — or, if signup is human-only, stop and send the user `https://notes.com/connect` and retry **once** after they confirm. |
> | 500 | `RESOLVER_ERROR` or `CONFIG_ERROR` | Server error during account lookup. Wait briefly and retry **once** with the same token. |
> ```

> \[tab] Reject Unknown Users (Inline)
>
> Use this template for small APIs when all routes use `verifyAgentAccount` / `requireAgentAccount` and unknown users must connect an existing account in your browser UI:
>
> ```markdown title="public/auth.md" theme={null}
> # Notes API
>
> Accepts AgentOnboard Bearer tokens against the Notes account matching the verified email.
>
> ## Audience
>
> `notes.com` — call `get_token(domain: "notes.com")` and send `Authorization: Bearer <token>` on all protected routes.
>
> ## Endpoints
>
> ### `POST /api/notes`
>
> Create a note. Rate limited to 60 requests per minute per account.
>
> - Request: `{ "title": string, "body": string }`
> - Success: `201` with `{ "id": string, "title": string, "body": string }`
>
> ### `GET /api/notes`
>
> List the calling account's notes.
>
> - Request: empty body; optional query `limit` (default 50, max 200)
> - Success: `200` with `{ "notes": Array<{ "id": string, "title": string }> }`
>
> ## When a request is rejected
>
> | Status | `code` | What to do |
> |---|---|---|
> | 401 | any | Token expired or rejected. Call `get_token(domain: "notes.com")` and retry **once**; on a second 401, stop and report the response body. |
> | 403 | `ACCOUNT_REQUIRED` | Valid token, no Notes account. Stop and ask the human to connect or create their account at https://notes.com/connect, then retry **once** after they confirm. |
> | 500 | `RESOLVER_ERROR` or `CONFIG_ERROR` | Server error during account lookup. Wait briefly and retry **once** with the same token. |
> ```

> \[tab] Allow Agent Signup (Inline)
>
> Use this template for small APIs when you expose a dedicated `POST /api/signup` handler with `createAgentAccount` so agents can register new users automatically:
>
> ```markdown title="public/auth.md" theme={null}
> # Notes API
>
> Accepts AgentOnboard Bearer tokens against the Notes account matching the verified email.
>
> ## Audience
>
> `notes.com` — call `get_token(domain: "notes.com")` and send `Authorization: Bearer <token>` on all protected routes.
>
> ## Endpoints
>
> ### `POST /api/notes`
>
> Create a note. Rate limited to 60 requests per minute per account.
>
> - Request: `{ "title": string, "body": string }`
> - Success: `201` with `{ "id": string, "title": string, "body": string }`
>
> ### `GET /api/notes`
>
> List the calling account's notes.
>
> - Request: empty body; optional query `limit` (default 50, max 200)
> - Success: `200` with `{ "notes": Array<{ "id": string, "title": string }> }`
>
> ## When a request is rejected
>
> | Status | `code` | What to do |
> |---|---|---|
> | 401 | any | Token expired or rejected. Call `get_token(domain: "notes.com")` and retry **once**; on a second 401, stop and report the response body. |
> | 403 | `ACCOUNT_REQUIRED` | Valid token, no Notes account. Call `POST /api/signup` (empty body, same Bearer token; expects `201` with `{ "user": string, "created": boolean }`), then retry the original request **once**. |
> | 500 | `RESOLVER_ERROR` or `CONFIG_ERROR` | Server error during account lookup. Wait briefly and retry **once** with the same token. |
> ```

***

## Pre-publish checklist

- [ ] Both `https://<your-domain>/auth.md` and `https://<your-domain>/.well-known/auth.md` return `200 OK` without authentication or cross-host redirects.
- [ ] Any linked `openapi.json` or `utcp.json` URL under `## Endpoints` returns `200 OK` over HTTPS without authentication.
- [ ] `## Audience` matches the normalized `audience` string in your backend code.
- [ ] The `403 ACCOUNT_REQUIRED` row matches your live flow (browser connect URL or `POST /api/signup`).

> \[card] [Accounts & Agent Signup](accounts.md)
>
> Compare rejecting unknown users vs. adding POST /api/signup.

> \[card] [Testing & Production](testing-and-production.md)
>
> Run all six curl checks before going live.

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
