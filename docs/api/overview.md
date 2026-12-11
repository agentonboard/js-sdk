> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# API Overview

> HTTP endpoints and OpenAPI specification for minting Agent Identity Tokens, inspecting API Keys, and fetching public JWKS keys.

Base URL: `https://agentonboard.xyz`

All authenticated API requests require your AgentOnboard API Key (`aon_live_...`) in the `Authorization` header:

```http theme={null}
Authorization: Bearer aon_live_your_key_here
```

Create and manage API Keys on [Dashboard Keys](https://agentonboard.xyz/dashboard/keys).

***

## Endpoints

> \[card] [POST /api/v1/token/exchange](token-exchange.md)
>
> Exchange an API Key for a short-lived, domain-scoped RS256 Agent Identity Token.

> \[card] [GET /api/v1/whoami](whoami.md)
>
> Inspect the email, display name, and key prefix bound to an API Key.

> \[card] [GET /.well-known/jwks.json](jwks.md)
>
> Fetch the public RSA Signing Keys used to verify tokens locally.

> \[card] [Remote MCP Server (/api/mcp)](remote-mcp.md)
>
> Streamable HTTP / SSE MCP server exposing get\_token and whoami tools.

***

## OpenAPI specification

The full OpenAPI 3.1.0 specification is published in [`openapi.json`](https://docs.agentonboard.xyz/openapi.json) and powers the interactive API playground on each endpoint page.

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
