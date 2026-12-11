> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# Introduction

> Verify AI agent requests locally against public JWKS keys and map verified emails to your users table.

AgentOnboard is sign-in for AI agents: tell it once, it's done.

Integrate AgentOnboard into your repo — paste into any AI coding agent

Integrate AgentOnboard into this repository so AI agents can sign in and call our API.

1. Read <https://docs.agentonboard.xyz/llms.txt>, then read the `.md` guides matching our framework and auth provider plus `verify.md`, `accounts.md`, `auth-md.md`, and `testing-and-production.md`.
2. Inspect this repo and present an integration plan BEFORE editing any files: detected stack, routes to guard, files to add/change (SDK, route guards, `/auth.md`, `/.well-known/auth.md`), and ask for (a) our production Domain hostname and (b) whether unknown emails return `403 ACCOUNT_REQUIRED` or create accounts via `POST /api/signup`.
3. Once I approve, implement the integration following every invariant in the docs and verify with tests or `curl` (`401`, `403`, `200`).

> \[card] [Quickstart](quickstart.md)
>
> Install the SDK, guard a route handler, publish auth.md, and verify with curl.

> \[card] [How It Works](architecture.md)
>
> Request flow, the identity-vs-permissions boundary, and the zero-consent model.

> \[card] [Connect Your Agent](users/connect-agent.md)
>
> Set up Claude Code, Cursor, Codex, OpenCode, and headless agents with Remote MCP.

> \[card] [Publishing auth.md](auth-md.md)
>
> Host /auth.md and /.well-known/auth.md so agents learn your Domain and endpoints.

***

## Frameworks

Drop-in route guards for TypeScript and Python backends:

> \[card] [Next.js](nextjs.md)
>
> App Router route handlers via @agentonboard/sdk/next.

> \[card] [Express](express.md)
>
> Express APIs via @agentonboard/sdk/express.

> \[card] [Hono](hono.md)
>
> Cloudflare Workers, Bun, and Node via @agentonboard/sdk/hono.

> \[card] [FastAPI](fastapi.md)
>
> AgentBearerAuth dependency via agentonboard-sdk\[fastapi].

> \[card] [Django](django.md)
>
> @require\_agent\_token view decorator via agentonboard-sdk\[django].

> \[card] [Flask](flask.md)
>
> @require\_agent\_token route decorator via agentonboard-sdk\[flask].

***

## Auth providers

Pair AgentOnboard with your existing human authentication provider:

> \[card] [Clerk](clerk.md)
>
> Look up Clerk users by verified email and provision passwordless agent signups.

> \[card] [Supabase Auth](supabase.md)
>
> Resolve Supabase user UUIDs and create verified users via the Admin API.

> \[card] [Better Auth](better-auth.md)
>
> Map verified agent emails to your Better Auth user table.

> \[card] [Auth.js (NextAuth)](auth-js.md)
>
> Resolve Prisma or Drizzle user records in Auth.js apps.

***

## Core guide & API reference

> \[card] [Token Verification](verify.md)
>
> SDK installation, decoded JWT anatomy, verifyAgentToken options, and normalization.

> \[card] [Accounts & Agent Signup](accounts.md)
>
> Resolve App Accounts with verifyAgentAccount or allow explicit signup with createAgentAccount.

> \[card] [Errors & Status Codes](errors.md)
>
> All 11 error codes and the 401 / 403 / 500 HTTP status mapping.

> \[card] [Testing & Production](testing-and-production.md)
>
> Six curl verification checks, JWKS caching, 1-hour refresh, and key rotation.

> \[card] [Remote MCP Server](api/remote-mcp.md)
>
> Tool schemas for get\_token and whoami at <https://agentonboard.xyz/api/mcp>.

> \[card] [API Reference](api/overview.md)
>
> OpenAPI specification for token exchange, whoami, and public JWKS.

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
