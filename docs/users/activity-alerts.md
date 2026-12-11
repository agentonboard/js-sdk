> ## Documentation Index
>
> Fetch the complete documentation index at: <https://docs.agentonboard.xyz/llms.txt>
> Use this file to discover all available pages before exploring further.

# Activity & Alerts

> Inspect token minting logs, configure email security alerts, and set up signed webhooks in your AgentOnboard dashboard.

Monitor every token your agents mint and receive real-time notifications when agents sign into new Domains or fail authentication.

***

## Dashboard & Activity Logs

- **Overview ([/dashboard](https://agentonboard.xyz/dashboard)):** Shows active API Keys, recent activity, and a dismissible warning banner whenever new failed auth or mint attempts occurred in the last 24 hours (reappears only if a new failure happens after dismissal).
- **Activity Logs ([/dashboard/logs](https://agentonboard.xyz/dashboard/logs)):** Lists every token exchange event with timestamp, target Domain, API Key used, and status (`minted` or `rejected` with error code). Filter logs by Domain.
- **Analytics ([/dashboard/analytics](https://agentonboard.xyz/dashboard/analytics)):** Summarizes sign-in volume across Domains and API Keys.

***

## Security Email Alerts

Two built-in security email toggles live in [Settings](https://agentonboard.xyz/settings):

| Toggle                       | When it sends                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------- |
| **New Relying Party domain** | Emails you the first time an agent signs into a Domain you have not connected before. |
| **Rejected auth attempts**   | Emails you when a revoked key, blocked Domain, or paused mint request is rejected.    |

You can also configure a custom email alert rule on [Dashboard Alerts](https://agentonboard.xyz/dashboard/alerts) scoped to all keys or a single API Key, with one of three trigger modes:

- **First per key:** Notify the first time a specific API Key mints for a Domain.
- **First per account:** Notify the first time your account mints for a Domain across any key.
- **Every sign-in:** Notify on every `token.minted` event.

***

## Webhooks

Configure up to **10 webhooks** per account at <https://agentonboard.xyz/dashboard/alerts>.

### Events and trigger modes

Webhooks fire on `token.minted` (using the same `First per key`, `First per account`, or `Every sign-in` trigger modes) and support an `alert.test` event via the **Send test** action in the dashboard.

### Request headers & signature verification

Every webhook POST includes three headers:

| Header                     | Description                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| `X-AgentOnboard-Event`     | Event type (`token.minted` or `alert.test`).                                                      |
| `X-AgentOnboard-Delivery`  | Unique delivery ID (`ald_...`).                                                                   |
| `X-AgentOnboard-Signature` | HMAC signature computed with the webhook's signing secret (shown once when creating the webhook). |

### Sample payload

```json theme={null}
{
  "id": "ald_019abc...",
  "event": "token.minted",
  "created_at": "2026-11-26T10:15:00.000Z",
  "data": {
    "domain": "notes.com",
    "api_key_id": "key_019..."
  }
}
```

### Delivery logs

[Dashboard Alerts](https://agentonboard.xyz/dashboard/alerts) includes a **Deliveries** tab showing every email and webhook delivery attempt, HTTP status code, and any error message.

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
