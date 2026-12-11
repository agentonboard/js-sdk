> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# GET /.well-known/jwks.json

> Returns the RFC 7517 JSON Web Key Set (JWKS) containing AgentOnboard's public RSA-2048 signing keys. Relying Party backends and `@agentonboard/sdk` fetch and cache this endpoint to verify Agent Identity Tokens locally.

## OpenAPI

```yaml GET /.well-known/jwks.json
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
  /.well-known/jwks.json:
    get:
      summary: Fetch Public JWKS Keys
      description: >-
        Returns the RFC 7517 JSON Web Key Set (JWKS) containing AgentOnboard's
        public RSA-2048 signing keys. Relying Party backends and
        `@agentonboard/sdk` fetch and cache this endpoint to verify Agent
        Identity Tokens locally.
      operationId: getJwks
      responses:
        '200':
          description: Public JSON Web Key Set.
          content:
            application/json:
              schema:
                type: object
                required:
                  - keys
                properties:
                  keys:
                    type: array
                    items:
                      type: object
                      required:
                        - kty
                        - kid
                        - alg
                        - use
                        - 'n'
                        - e
                      properties:
                        kty:
                          type: string
                          example: RSA
                        kid:
                          type: string
                          example: aon_2026_v1
                        alg:
                          type: string
                          example: RS256
                        use:
                          type: string
                          example: sig
                        'n':
                          type: string
                          description: RSA public modulus (base64url-encoded).
                        e:
                          type: string
                          example: AQAB

```

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
