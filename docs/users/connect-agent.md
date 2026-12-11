> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# Connect Your Agent

> Connect your AI Agent to AgentOnboard Remote MCP in minutes so it can mint short-lived domain-scoped tokens on your behalf.

AgentOnboard connects AI Agents to apps and APIs through our hosted **Remote MCP server** at `https://agentonboard.xyz/api/mcp`. You do not need a local CLI or background daemon.

## Copy-paste agent prompt

Paste this prompt into Claude Code, Cursor, Codex, or another MCP-capable agent to set up AgentOnboard:

```text theme={null}
Set up AgentOnboard for my AI agent.

1. Read these docs before making changes:
   - https://docs.agentonboard.xyz/users/connect-agent.md
   - https://docs.agentonboard.xyz/users/mcp-clients.md
2. Ask me before writing config files:
   - Which MCP client(s) should we configure (Claude Code, Claude Desktop, Cursor, Codex, OpenCode, Hermes, Pi, OpenClaw, or CI/Docker)?
   - Should the MCP config be global (user-wide) or scoped to this project?
   - Ask me for my AgentOnboard API Key (`aon_live_...` from https://agentonboard.xyz/dashboard/keys).
3. Configure the Remote MCP server at `https://agentonboard.xyz/api/mcp` with `Authorization: Bearer <API_KEY>` (never echo the raw key back in chat and never commit it to git).
4. Install the AgentOnboard skill:
   `npx skills add agentonboard/skills -g -a '*' -s '*' -y`
5. Verify the connection by calling the `whoami` MCP tool (or testing `GET https://agentonboard.xyz/api/v1/whoami` / `POST https://agentonboard.xyz/api/v1/token/exchange`).
```

***

## Three-step manual setup

**1. Create an API Key**

Sign in to your [AgentOnboard Dashboard](https://agentonboard.xyz/dashboard/keys) and create a new API Key (`aon_live_...`) for an Agent. Copy it immediately, or open [Quick Connect](https://agentonboard.xyz/dashboard/quick-connect) for pre-filled client commands.

**2. Configure your MCP Client**

Add `https://agentonboard.xyz/api/mcp` with your `Authorization: Bearer aon_live_...` header to your MCP Client, then install the AgentOnboard skill so your agent knows how to read `auth.md` files:

```bash theme={null}
npx skills add agentonboard/skills -g -a '*' -s '*' -y
```

See [MCP Client Setup](mcp-clients.md) for exact commands and config paths across Claude Code, Claude Desktop, Cursor, Codex, OpenCode, Hermes, Pi, OpenClaw, and CI/Docker.

**3. Verify with whoami**

Reload your agent session and ask it to run the `whoami` MCP tool:

```text theme={null}
Run the whoami tool and tell me which AgentOnboard account is connected.
```

Expected response:

```json theme={null}
{
  "email": "ada@example.com",
  "name": "Ada Lovelace",
  "keyPrefix": "aon_live_abcd"
}
```

***

## Troubleshooting

| Symptom                     | Cause                                                               | Fix                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `get_token` tool not found  | Agent session was not reloaded after writing MCP config.            | Restart your agent session (`/exit` in Claude Code, reload window in Cursor).                                                   |
| `401 Unauthorized` from MCP | API Key is invalid, revoked, or missing `Bearer `.                  | Confirm `Authorization: Bearer aon_live_...` and check key status on [Dashboard Keys](https://agentonboard.xyz/dashboard/keys). |
| `403` from an app           | Token is valid, and you do not have an App Account at that app yet. | Follow the app's connect link or let the agent complete `POST /api/signup` if the app supports it.                              |
| `403` when minting a token  | Domain is blocked or minting is paused in your settings.            | Check [Settings](https://agentonboard.xyz/settings) to unpause minting or allow the Domain.                                     |

***

> \[card] [MCP Client Setup](mcp-clients.md)
>
> Copy-paste configs for Claude Code, Claude Desktop, Cursor, Codex, OpenCode, Hermes, Pi, OpenClaw, and CI.

> \[card] [Managing API Keys](api-keys.md)
>
> Create, name, rotate, and revoke API Keys in /dashboard/keys.

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
