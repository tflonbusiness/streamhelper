---
name: Media Interactive reject chat notifications
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: event-driven side effect at integration boundary
scope: Kick bot chat when a viewer song order is rejected at webhook validation
status: final
created: 2026-10-25
updated: 2026-10-25
binds:
  - SPEC-youtube-media-module CAP-8
  - SPEC-kick-chat-bot AD-1
sources:
  - server/src/media-interactive/kick-redemption.handler.ts
  - server/src/media-interactive/media-interactive.service.ts
  - server/src/kick-chat/kick-chat-reply.service.ts
  - _bmad-output/specs/spec-youtube-media-module/SPEC.md
  - _bmad-output/specs/spec-kick-chat-bot/ARCHITECTURE-SPINE.md
companions:
  - _bmad-output/specs/spec-youtube-media-module/SPEC.md
---

# Architecture Spine — Media Interactive reject chat notifications

## Design Paradigm

**Event-driven side effect at the integration boundary.** Queue validation and `reject_reason` stay in `MediaInteractiveService`. Kick chat delivery runs only after a redemption webhook yields a **new** `rejected` row, gated by streamer settings and resolved through `KickChatReplyService`.

```mermaid
flowchart LR
  WH["channel.reward.redemption.updated"] --> H[KickRedemptionHandler]
  H --> S[MediaInteractiveService.handleKickRedemption]
  S --> DB[(media_interactive_item)]
  H --> N[RejectChatNotifier]
  N --> SET[media_interactive_settings.reject_chat_notify]
  N --> LOC[accounts.locale]
  N --> EV[(kick_chat_events)]
  N --> R[KickChatReplyService]
  R --> K["POST /public/v1/chat"]
```

## Inherited Invariants

| Inherited | From parent | Binds here |
| --- | --- | --- |
| AD-1 single webhook ingress | spec-kick-chat-bot | Redemption and chat share `POST /webhooks/kick`; no separate notify URL |
| CAP-8 reject codes | spec-youtube-media-module | `invalid_youtube_url`, `duration_exceeds_limit`, `playlists_disabled` only; burned points unchanged |
| Reject row on failed validation | spec-youtube-media-module / kick-redemption-webhook.md | Notify is additive; does not change queue insert rules |

## Invariants & Rules

### AD-1 — Streamer-controlled cases [ADOPTED]

- **Binds:** `media_interactive_settings.reject_chat_notify`, Media Interactive viewer-order settings UI, CAP-8
- **Prevents:** Always-on spam or ops-only env flags per reject type
- **Rule:** JSON shape `{ "enabled": boolean, "reasons": { "<reject_reason_code>": boolean } }`. Defaults: `enabled: false`, each known reason `true`. Send a chat message only when `enabled` and `reasons[reject_reason] === true` for the row’s `reject_reason`.

### AD-2 — Default copy only (MVP) [ADOPTED]

- **Binds:** Server reject-chat copy module, `KickChatReplyService` new method
- **Prevents:** Dashboard-edited templates without a persisted schema in v1
- **Rule:** Message body is built from server-owned default templates per `(locale, reject_reason)`. Wording may mirror dashboard `mediaInteractive.rejectedReason.*` but lives on the server for this release. Custom per-reason text is **Deferred**.

### AD-3 — Locale from account / channel settings [ADOPTED]

- **Binds:** `accounts.locale` (`en` \| `ru`), dashboard channel language setting
- **Prevents:** Chat language following browser `localStorage` while the channel preference differs
- **Rule:** Resolve copy with `accounts.locale` for the redemption’s `account_id`; fallback `en` if null. Operator dashboard i18n files are not read at runtime.

### AD-4 — Threaded reply via chat correlation [ADOPTED]

- **Binds:** `kick_chat_events`, redemption parser (`redeemer.user_id`), `KickChatReplyService` `reply_to_message_id`
- **Prevents:** Assuming `channel.reward.redemption.updated` includes a chat `message_id` (it does not per KickDevDocs v1)
- **Rule:** Before send, resolve `replyToMessageId` = latest `kick_chat_events.message_id` where `broadcaster_id` matches, `sender_id` = redeemer Kick user id, `content` contains normalized `user_input` (trimmed URL/text), `received_at` within **10 minutes** before redemption processing time. Outbound **must** include `reply_to_message_id` when this lookup succeeds. If lookup fails, **do not send**; log `reject_chat_no_reply_target` (strict reply requirement).

### AD-5 — Idempotent notify per redemption [ADOPTED]

- **Binds:** `media_interactive_item.kick_redemption_id`, `reject_chat_notified_at`
- **Prevents:** Duplicate Kick chat on webhook retries
- **Rule:** Set `reject_chat_notified_at` only after successful Kick API accept; skip notify when column already set or row is idempotent replay of an existing redemption.

### AD-6 — Kick adapter owns delivery [ADOPTED]

- **Binds:** `KickRedemptionHandler`, `KickChatModule` / `forwardRef` import if needed
- **Prevents:** `MediaInteractiveService` importing Kick HTTP or chat tokens
- **Rule:** `handleKickRedemption` returns `{ item, wasNewReject }` (or equivalent); handler/notifier in `media-interactive` + `kick-chat` boundary calls `KickChatReplyService.sendMediaInteractiveReject(...)`. Domain service does not call Kick chat.

### AD-7 — Webhook validation rejects only [ADOPTED]

- **Binds:** CAP-8 intake path, mod `skip` API
- **Prevents:** Chat messages for mod skip without a stable `reject_reason`
- **Rule:** Notify only when intake creates/returns `status = rejected` with non-null `reject_reason` from webhook validation. Mod skip of `queued` items is out of scope.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming | DB/snake: `reject_chat_notify`, `reject_chat_notified_at`; API camelCase mirrors existing media-interactive settings |
| Data & formats | `reject_reason` codes unchanged; notify config is JSONB on settings row |
| State & cross-cutting | Kick send failures: log warn, do not roll back rejected row; do not set `reject_chat_notified_at` on failure |
| Auth | Settings PATCH: existing owner/moderator media-interactive settings auth |

## Stack

| Name | Version |
| --- | --- |
| NestJS (server) | repo pin |
| PostgreSQL | repo pin |
| Kick webhooks | `channel.reward.redemption.updated` v1 |
| Kick chat API | `POST /public/v1/chat` with `reply_to_message_id` |

## Structural Seed

```text
server/
  migrations/038_media_interactive_reject_chat.sql   # reject_chat_notify, reject_chat_notified_at, accounts.locale if missing
  src/media-interactive/
    kick-redemption.handler.ts                       # trigger notifier after new reject
    media-interactive-reject-chat.notifier.ts        # settings + locale + correlation + idempotency
    media-interactive-reject-chat-copy.ts            # default en/ru templates
  src/kick-chat/
    kick-chat-reply.service.ts                       # sendMediaInteractiveReject(...)
app/
  src/components/media-interactive/...               # toggles per reason under viewer orders settings
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| CAP-8 validation reject | `MediaInteractiveService.handleKickRedemption` | Inherited CAP-8 codes |
| CAP-8 reject chat notify (new) | `KickRedemptionHandler` + reject notifier | AD-1–AD-7 |
| Kick bot transport | `KickChatReplyService` | AD-4, AD-6, kick-chat-bot AD-1 |
| Reply target | `kick_chat_events` + `KickCommandRouter` intake | AD-4 |

## Open question

| Item | Revisit when |
| --- | --- |
| Strict skip when no `kick_chat_events` match | After live test: if most redemptions are UI-only, consider fallback `@mention` without thread or prompt viewer to paste link in chat first |

## Deferred

- Per-reason custom message templates in settings
- Bot message on successful enqueue
- Mod skip / post-queue reject notifications
- Locales beyond `en` / `ru`
- Automatic Kick point refunds (unchanged non-goal)
