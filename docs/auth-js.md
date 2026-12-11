> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# Auth.js

> Authenticate AI agents alongside Auth.js (NextAuth) by mapping agent tokens to existing user accounts and provisioning agent signups.

Auth.js (formerly NextAuth) manages cookie-based sessions for human users in Next.js applications; AgentOnboard provides the API token layer for AI agents calling your protected routes.

## Copy-paste agent prompt

```text theme={null}
Integrate AgentOnboard with Auth.js (NextAuth) in this repository.

1. Inspect the codebase and install `@agentonboard/sdk`.
2. Read these docs before editing:
   - https://docs.agentonboard.xyz/auth-js.md
   - https://docs.agentonboard.xyz/verify.md
   - https://docs.agentonboard.xyz/accounts.md
   - https://docs.agentonboard.xyz/auth-md.md
3. Ask me three questions before writing code:
   - Which database adapter (Prisma, Drizzle, etc.) holds Auth.js users, and which routes should accept agent tokens?
   - Should unknown emails return `403 ACCOUNT_REQUIRED` (reject) or create a verified user on `POST /api/signup`?
   - What is the production Domain hostname (e.g. `notes.com` or `api.notes.com`)?
4. Implement the integration following these invariants:
   - Use `requireAgentAccount` (and `createAgentAccount` on `POST /api/signup` if enabled).
   - Hardcode `audience` to the normalized production Domain.
   - Normalize emails with `normalizeEmail(email)` from `@agentonboard/sdk` (never raw `email.toLowerCase()`).
   - Serve the discovery file at both `/auth.md` and `/.well-known/auth.md` with matching `## Audience` and `403` instructions.
5. Verify against localhost by minting a test token with `POST https://agentonboard.xyz/api/v1/token/exchange` and testing `403 ACCOUNT_REQUIRED`, `200 OK`, and `401 INVALID_SIGNATURE`.
```

***

## 1. Verifying existing Auth.js users

In your App Router route handler, use `requireAgentAccount` and query your database adapter with `normalizeEmail(email)`:

```ts title="app/api/notes/route.ts" theme={null}
import { normalizeEmail } from "@agentonboard/sdk";
import { requireAgentAccount } from "@agentonboard/sdk/next";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await requireAgentAccount(request, {
    audience: "notes.com",
    resolveAccount: async ({ email }) => {
      const user = await prisma.user.findUnique({
        where: { email: normalizeEmail(email) },
      });

      return user?.id ?? null;
    },
  });

  // Automatically returns 401 (expired/invalid) or 403 (ACCOUNT_REQUIRED)
  if (!session.ok) return session.response;

  // session.user is your database user ID
  return Response.json({ success: true, user_id: session.user });
}
```

***

## 2. Enabling agent signup with Auth.js

Add an explicit signup route using `createAgentAccount`:

```ts title="app/api/signup/route.ts" theme={null}
import { createAgentAccount, normalizeEmail } from "@agentonboard/sdk";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const outcome = await createAgentAccount({
    token: request.headers.get("Authorization") ?? "",
    audience: "notes.com",
    resolveAccount: async ({ email }) => {
      const user = await prisma.user.findUnique({
        where: { email: normalizeEmail(email) },
      });
      return user?.id ?? null;
    },
    createAccount: async ({ email }) => {
      const newUser = await prisma.user.create({
        data: {
          email: normalizeEmail(email),
          emailVerified: new Date(),
        },
      });

      return newUser.id;
    },
  });

  if (!outcome.ok) {
    return Response.json(
      { code: outcome.code, error: outcome.error },
      { status: outcome.code === "RESOLVER_ERROR" || outcome.code === "CONFIG_ERROR" ? 500 : 401 },
    );
  }

  return Response.json(
    { user_id: outcome.user, created: outcome.created },
    { status: 201 },
  );
}
```

> \[!NOTE]
>
> **`emailVerified: new Date()`**
>
> AgentOnboard tokens are backed by a verified email address, so you can mark `emailVerified` on creation.

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
