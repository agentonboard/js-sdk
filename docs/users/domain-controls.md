> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# Domain Controls

> Pause minting globally, configure token lifetime and display name sharing, and allow or block specific Domains in Settings.

Control where and how your agents can mint Agent Identity Tokens at <https://agentonboard.xyz/settings>.

***

## Emergency kill switch (Pause all minting)

In [Settings](https://agentonboard.xyz/settings), toggle **Pause all minting** to block every `get_token` and `POST /api/v1/token/exchange` call across all of your API Keys immediately.

- Existing API Keys stay intact so you can resume minting later without reconfiguring any MCP Client.
- Rejected mint attempts appear in [Activity Logs](https://agentonboard.xyz/dashboard/logs) and trigger rejected-auth alerts if enabled.

***

## Token policy

Configure how minted tokens behave across your workspace:

| Setting                | Options                                      | Effect                                                                                                                   |
| ---------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Token lifetime**     | `5 min` (`300s`, default) or `1 min` (`60s`) | Sets how long newly minted Agent Identity Tokens stay valid before expiring.                                             |
| **Share display name** | On / Off                                     | Controls whether your display name is included in minted tokens. Your verified email and subject ID are always included. |

***

## Connected apps (Allow / Block Domains)

Every Domain your agents have interacted with appears under **Connected apps** in [Settings](https://agentonboard.xyz/settings).

- Switch any Domain between **Allowed** and **Blocked**.
- Blocking a Domain prevents any of your API Keys from minting tokens for that hostname.
- Agents attempting to mint a token for a blocked Domain receive `403` from AgentOnboard, and the rejected attempt is recorded in your [Activity Logs](https://agentonboard.xyz/dashboard/logs).

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
