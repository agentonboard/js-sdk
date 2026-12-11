> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# GET /api/v1/whoami

> Returns the verified human email, display name, and key prefix associated with the provided `aon_live_...` API key without minting a domain token.

## OpenAPI

```yaml GET /api/v1/whoami
openapi: 3.1.0
info:
  title: AgentOnboard Identity API
  version: 1.0.0
  description: >-
    Public HTTP endpoints for minting short-lived domain-scoped RS256 agent
    tokens, inspecting API key ownership, and fetching public JWKS signing keys.
servers:
  - url: https://agentonboard.xyz
    description: Production Identity Engine
security: []
paths:
  /api/v1/whoami:
    get:
      summary: Inspect API Key Identity
      description: >-
        Returns the verified human email, display name, and key prefix
        associated with the provided `aon_live_...` API key without minting a
        domain token.
      operationId: getWhoami
      responses:
        '200':
          description: Authenticated account details.
          content:
            application/json:
              schema:
                type: object
                required:
                  - ok
                  - email
                  - keyPrefix
                properties:
                  ok:
                    type: boolean
                    example: true
                  email:
                    type: string
                    example: ada@example.com
                  name:
                    type:
                      - string
                      - 'null'
                    example: Ada Lovelace
                  keyPrefix:
                    type: string
                    example: aon_live_abcd
        '401':
          description: Missing, invalid, or revoked API key.
          content:
            application/json:
              schema:
                type: object
                properties:
                  ok:
                    type: boolean
                    example: false
                  error:
                    type: string
                    example: invalid_api_key
                  message:
                    type: string
                    example: Invalid or nonexistent API key
      security:
        - bearerAuth: []
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      description: >-
        Your AgentOnboard API key (`aon_live_...`), created on
        https://agentonboard.xyz/dashboard.

```

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
