---
name: music.youtube.com track intake
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: anti-corruption adapter
scope: Media Interactive URL intake for single YouTube Music track links
status: final
created: 2026-10-25
updated: 2026-10-25
binds:
  - SPEC-media-interactive-module CAP-6
  - SPEC-media-interactive-module CAP-8
sources:
  - server/src/media-interactive/youtube-url.ts
  - server/src/media-interactive/youtube-metadata.ts
  - _bmad-output/specs/spec-youtube-media-module/SPEC.md
companions: []
---

# Architecture Spine — music.youtube.com track intake

## Design Paradigm

**Anti-corruption adapter.** `extractYoutubeVideoId` is the only boundary that understands share-URL hosts. Everything downstream — queue rows, oEmbed, duration fetch, overlay IFrame — speaks the existing YouTube video id and the canonical watch URL.

```mermaid
flowchart LR
  intake["Staff paste or Kick redemption"] --> adapter["extractYoutubeVideoId"]
  adapter --> canon["video id + youtube.com/watch"]
  canon --> meta["oEmbed and watch HTML"]
  canon --> row["media_interactive_item"]
  canon --> player["YouTube IFrame API"]
```

## Invariants & Rules

### AD-1 — One video identity [ADOPTED]

- **Binds:** `media_interactive_item.youtube_video_id`, `youtube_url`, overlay player
- **Prevents:** a second provider, column, or player origin for YouTube Music
- **Rule:** An accepted track is the existing 11-character YouTube video id. The stored `youtube_url` on an accepted row is the canonical watch URL from `normalizeYoutubeWatchUrl(videoId)`. `music.youtube.com` is never persisted and never loaded in the IFrame.

### AD-2 — Alias host at the extractor

- **Binds:** `server/src/media-interactive/youtube-url.ts`
- **Prevents:** staff UI, webhook handler, and metadata each accepting a different grammar
- **Rule:** After stripping a leading `www.`, host `music.youtube.com` uses the same `/watch?v=` path and `^[a-zA-Z0-9_-]{11}$` check as `youtube.com`. Other music paths (`/browse`, `/playlist` without a parseable `v`) return null. Tests in `youtube-url.spec.ts` cover one `music.youtube.com/watch?v=` URL.

### AD-3 — Metadata stays on youtube.com [ADOPTED]

- **Binds:** `fetchYoutubeVideoMetadata`, overlay script `youtube.com/iframe_api`
- **Prevents:** oEmbed or HTML duration fetched from `music.youtube.com`
- **Rule:** Title and duration are loaded from the canonical `www.youtube.com` watch URL, as today. A music alias that yields a video id follows the same duration limit and reject reasons (`invalid_youtube_url`, `duration_exceeds_limit`).

### AD-4 — Same gate for staff and viewers

- **Binds:** CAP-6 staff enqueue, CAP-8 Kick redemption
- **Prevents:** accepting the alias on one entry path only
- **Rule:** Both paths call `extractYoutubeVideoId`. The app does not grow a client-side URL parser. Copy stays the existing invalid-YouTube-link strings.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming | Keep `extractYoutubeVideoId` / `normalizeYoutubeWatchUrl`. No `YoutubeMusic*` type or column. |
| Data & formats | Video id charset unchanged. Accepted `youtube_url` is the canonical watch URL. |
| State & cross-cutting | Enqueue, points, and playback state machines unchanged. No new env or provider config. |

## Stack

| Name | Version |
| --- | --- |
| TypeScript | ^6.0.2 |
| Vitest | ^4.1.2 |
| @types/node | ^24.0.0 |

## Structural Seed

```text
server/src/media-interactive/
  youtube-url.ts          # host alias
  youtube-url.spec.ts     # music.youtube.com/watch?v= case
  youtube-metadata.ts     # unchanged target host
  media-interactive.service.ts
```

```mermaid
flowchart TB
  subgraph runtime [Existing process]
    api["Media Interactive API and Kick webhook"]
    adapter["youtube-url.ts"]
    api --> adapter
  end
  yt["www.youtube.com oEmbed, watch HTML, IFrame"]
  adapter --> yt
```

No new service, migration, or environment. Outbound calls stay on `www.youtube.com`.

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| CAP-6 staff single-track add | `resolveEnqueueUrls` → `extractYoutubeVideoId` | AD-1, AD-2, AD-4 |
| CAP-8 viewer redemption | same extractor | AD-1, AD-2, AD-3, AD-4 |
| Overlay playback | existing IFrame on canonical id | AD-1, AD-3 |

## Deferred

- Album, browse, and share URLs that have no `v` video id. Revisit only if a real pasted link of that shape must enqueue.
- YouTube Music list ids that are not `PL…` (`RD…`, `OLAK…`). Playlist expansion already keys off `list` starting with `PL` and fetches `youtube.com/playlist`. A `watch?v=` link that also carries another `list` still enqueues the single video when `extractPlaylistId` does not match.
- Changing operator copy, reject-reason codes, or schema.
