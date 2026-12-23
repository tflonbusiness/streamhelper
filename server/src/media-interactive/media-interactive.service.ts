import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import {
  MEDIA_INTERACTIVE_DEFAULTS,
  type MediaInteractiveBackupCutover,
} from './media-interactive-defaults.js';
import { extractYoutubeVideoId } from './youtube-url.js';
import { type MusicProvider, parseYandexTrack, resolveMusicOrder } from './music-order.js';

export type MediaInteractiveListKind = 'queue' | 'backup';
export type MediaInteractiveItemSource = 'viewer' | 'staff';
export type MediaInteractiveItemStatus =
  | 'pending'
  | 'queued'
  | 'playing'
  | 'played'
  | 'skipped'
  | 'failed'
  | 'rejected';

export type MediaInteractiveItemDto = {
  id: number;
  listKind: MediaInteractiveListKind;
  source: MediaInteractiveItemSource;
  provider: MusicProvider;
  trackUrl: string;
  trackId: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  title: string;
  durationSeconds: number;
  requesterNick: string;
  pointsCharged: number;
  status: MediaInteractiveItemStatus;
  rejectReason: string | null;
  sortOrder: number;
  createdAt: string;
};

export type MediaInteractiveSettingsDto = {
  musicProvider: MusicProvider;
  youtubeFallback: boolean;
  volume: number;
  showVideo: boolean;
  overlayWidth: number;
  overlayHeight: number;
  audioOverlayWidth: number;
  backupCutover: MediaInteractiveBackupCutover;
  maxViewerTrackDurationSeconds: number;
  viewerPlaylistsEnabled: boolean;
  maxPlaylistTracks: number;
  kickRewardIds: string[];
  playbackPaused: boolean;
  activeSource: 'queue' | 'backup';
  playingItemId: number | null;
};

@Injectable()
export class MediaInteractiveService {
  constructor(private readonly database: DatabaseService) {}

  private pool() {
    return this.database.getPool();
  }

  async requireMember(accountId: number, userId: number): Promise<void> {
    const ok = await this.database.hasActiveMembership(accountId, userId);
    if (!ok) {
      throw new ForbiddenException('Not a member of this account');
    }
  }

  private mapItem(row: Record<string, unknown>): MediaInteractiveItemDto {
    // Older clients still read the YouTube fields for video thumbnails.
    const storedId = String(row.youtube_video_id);
    const yandex = row.provider === 'yandex';
    return {
      provider: yandex ? 'yandex' : 'youtube',
      trackUrl: String(row.youtube_url),
      trackId: storedId,
      id: Number(row.id),
      listKind: row.list_kind as MediaInteractiveListKind,
      source: row.source as MediaInteractiveItemSource,
      youtubeUrl: yandex ? '' : String(row.youtube_url),
      youtubeVideoId: yandex ? '' : storedId,
      title: String(row.title),
      durationSeconds: Number(row.duration_seconds),
      requesterNick: String(row.requester_nick),
      pointsCharged: Number(row.points_charged),
      status: row.status as MediaInteractiveItemStatus,
      rejectReason: row.reject_reason ? String(row.reject_reason) : null,
      sortOrder: Number(row.sort_order),
      createdAt: new Date(row.created_at as Date).toISOString(),
    };
  }

  private async ensureSettings(accountId: number) {
    await this.pool().query(
      `
        INSERT INTO media_interactive_settings (account_id)
        VALUES ($1)
        ON CONFLICT (account_id) DO NOTHING
      `,
      [accountId],
    );
    const result = await this.pool().query(
      `SELECT * FROM media_interactive_settings WHERE account_id = $1`,
      [accountId],
    );
    return result.rows[0] as Record<string, unknown>;
  }

  private readKickRewardIds(raw: unknown): string[] {
    if (!Array.isArray(raw)) {
      return [];
    }
    return raw.map(String).filter(Boolean);
  }

  private formatSettings(row: Record<string, unknown>): MediaInteractiveSettingsDto {
    const kickIds = row.kick_reward_ids;
    return {
      youtubeFallback: row.youtube_fallback !== false,
      musicProvider: row.music_provider === 'yandex' ? 'yandex' : 'youtube',
      volume: Number(row.volume),
      showVideo: Boolean(row.show_video),
      overlayWidth: Number(row.overlay_width),
      overlayHeight: Number(row.overlay_height),
      audioOverlayWidth: Number(
        row.audio_overlay_width ?? MEDIA_INTERACTIVE_DEFAULTS.audioOverlayWidth,
      ),
      backupCutover: row.backup_cutover as MediaInteractiveBackupCutover,
      maxViewerTrackDurationSeconds: Number(
        row.max_viewer_track_duration_seconds,
      ),
      viewerPlaylistsEnabled: Boolean(
        row.viewer_playlists_enabled ??
          MEDIA_INTERACTIVE_DEFAULTS.viewerPlaylistsEnabled,
      ),
      maxPlaylistTracks: Number(
        row.max_playlist_tracks ?? MEDIA_INTERACTIVE_DEFAULTS.maxPlaylistTracks,
      ),
      kickRewardIds: Array.isArray(kickIds)
        ? kickIds.map(String)
        : MEDIA_INTERACTIVE_DEFAULTS.kickRewardIds,
      playbackPaused: Boolean(row.playback_paused),
      activeSource: row.active_source as 'queue' | 'backup',
      playingItemId:
        row.playing_item_id === null ? null : Number(row.playing_item_id),
    };
  }

  async getSettings(
    accountId: number,
    userId: number,
  ): Promise<MediaInteractiveSettingsDto> {
    await this.requireMember(accountId, userId);
    const row = await this.ensureSettings(accountId);
    return this.formatSettings(row);
  }

  async patchSettings(
    accountId: number,
    userId: number,
    patch: Partial<{
      musicProvider: MusicProvider;
      youtubeFallback: boolean;
      volume: number;
      showVideo: boolean;
      overlayWidth: number;
      overlayHeight: number;
      audioOverlayWidth: number;
      backupCutover: MediaInteractiveBackupCutover;
      maxViewerTrackDurationSeconds: number;
      viewerPlaylistsEnabled: boolean;
      maxPlaylistTracks: number;
      kickRewardIds: string[];
    }>,
  ): Promise<MediaInteractiveSettingsDto> {
    await this.requireMember(accountId, userId);
    await this.ensureSettings(accountId);

    const fields: string[] = [];
    const values: unknown[] = [accountId];
    let idx = 2;

    if (patch.youtubeFallback !== undefined) {
      if (typeof patch.youtubeFallback !== 'boolean') throw new BadRequestException('Invalid fallback setting');
      fields.push(`youtube_fallback = $${idx++}`);
      values.push(patch.youtubeFallback);
    }
    if (patch.musicProvider !== undefined) {
      if (patch.musicProvider !== 'youtube' && patch.musicProvider !== 'yandex') {
        throw new BadRequestException('Invalid music provider');
      }
      fields.push(`music_provider = $${idx++}`);
      values.push(patch.musicProvider);
    }
    if (patch.volume !== undefined) {
      fields.push(`volume = $${idx++}`);
      values.push(Math.min(100, Math.max(0, patch.volume)));
    }
    if (patch.showVideo !== undefined) {
      fields.push(`show_video = $${idx++}`);
      values.push(patch.showVideo);
    }
    if (patch.overlayWidth !== undefined) {
      fields.push(`overlay_width = $${idx++}`);
      values.push(Math.min(1920, Math.max(200, patch.overlayWidth)));
    }
    if (patch.overlayHeight !== undefined) {
      fields.push(`overlay_height = $${idx++}`);
      values.push(Math.min(1080, Math.max(120, patch.overlayHeight)));
    }
    if (patch.audioOverlayWidth !== undefined) {
      fields.push(`audio_overlay_width = $${idx++}`);
      values.push(Math.min(1920, Math.max(200, patch.audioOverlayWidth)));
    }
    if (patch.backupCutover !== undefined) {
      fields.push(`backup_cutover = $${idx++}`);
      values.push(patch.backupCutover);
    }
    if (patch.maxViewerTrackDurationSeconds !== undefined) {
      fields.push(`max_viewer_track_duration_seconds = $${idx++}`);
      values.push(Math.max(30, patch.maxViewerTrackDurationSeconds));
    }
    if (patch.viewerPlaylistsEnabled !== undefined) {
      fields.push(`viewer_playlists_enabled = $${idx++}`);
      values.push(patch.viewerPlaylistsEnabled);
    }
    if (patch.maxPlaylistTracks !== undefined) {
      fields.push(`max_playlist_tracks = $${idx++}`);
      values.push(Math.min(50, Math.max(1, patch.maxPlaylistTracks)));
    }
    if (patch.kickRewardIds !== undefined) {
      fields.push(`kick_reward_ids = $${idx++}::jsonb`);
      values.push(JSON.stringify(patch.kickRewardIds.map(String)));
    }

    if (fields.length > 0) {
      fields.push('updated_at = now()');
      await this.pool().query(
        `UPDATE media_interactive_settings SET ${fields.join(', ')} WHERE account_id = $1`,
        values,
      );
    }

    const row = await this.ensureSettings(accountId);
    return this.formatSettings(row);
  }

  async listItems(
    accountId: number,
    userId: number,
    listKind: MediaInteractiveListKind,
  ): Promise<MediaInteractiveItemDto[]> {
    await this.requireMember(accountId, userId);
    const result = await this.pool().query(
      `
        SELECT * FROM media_interactive_item
        WHERE account_id = $1 AND list_kind = $2
          AND status NOT IN ('played', 'skipped', 'failed', 'rejected')
        ORDER BY sort_order ASC, id ASC
      `,
      [accountId, listKind],
    );
    return result.rows.map((row) => this.mapItem(row));
  }

  async getPlaybackState(accountId: number, userId: number) {
    await this.requireMember(accountId, userId);
    const settingsRow = await this.ensureSettings(accountId);
    const settings = this.formatSettings(settingsRow);
    let nowPlaying: MediaInteractiveItemDto | null = null;
    if (settings.playingItemId) {
      const playing = await this.pool().query(
        `SELECT * FROM media_interactive_item WHERE id = $1 AND account_id = $2`,
        [settings.playingItemId, accountId],
      );
      if (playing.rows[0]) {
        nowPlaying = this.mapItem(playing.rows[0]);
      }
    }
    const recent = (value: unknown, seconds: number) =>
      value instanceof Date && Date.now() - value.getTime() < seconds * 1000;
    return {
      settings, nowPlaying,
      overlay: {
        obs: recent(settingsRow.obs_seen_at, 15),
        preview: recent(settingsRow.preview_seen_at, 15),
        recentlyFailed: recent(settingsRow.playback_failed_at, 60),
      },
    };
  }

  private async nextSortOrder(
    client: PoolClient,
    accountId: number,
    listKind: MediaInteractiveListKind,
  ): Promise<number> {
    const result = await client.query<{ max: number | null }>(
      `
        SELECT MAX(sort_order) AS max FROM media_interactive_item
        WHERE account_id = $1 AND list_kind = $2
      `,
      [accountId, listKind],
    );
    return (result.rows[0]?.max ?? -1) + 1;
  }

  private async insertItem(
    client: PoolClient,
    input: {
      accountId: number;
      listKind: MediaInteractiveListKind;
      source: MediaInteractiveItemSource;
      provider: MusicProvider;
      originalYandexId?: string | null;
      meta: { videoId: string; title: string; durationSeconds: number; watchUrl: string };
      requesterNick: string;
      pointsCharged: number;
      kickRedemptionId?: string;
      status?: MediaInteractiveItemStatus;
      rejectReason?: string;
    },
  ): Promise<MediaInteractiveItemDto> {
    const sortOrder = await this.nextSortOrder(
      client,
      input.accountId,
      input.listKind,
    );
    const result = await client.query(
      `
        INSERT INTO media_interactive_item (
          account_id, list_kind, source, youtube_url, youtube_video_id,
          title, duration_seconds, requester_nick, points_charged,
          kick_redemption_id, status, reject_reason, sort_order, provider, original_yandex_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *
      `,
      [
        input.accountId,
        input.listKind,
        input.source,
        input.meta.watchUrl,
        input.meta.videoId,
        input.meta.title,
        input.meta.durationSeconds,
        input.requesterNick,
        input.pointsCharged,
        input.kickRedemptionId ?? null,
        input.status ?? 'queued',
        input.rejectReason ?? null,
        sortOrder,
        input.provider,
        input.originalYandexId ?? null,
      ],
    );
    return this.mapItem(result.rows[0]);
  }

  private async knownVideos(accountId: number) {
    const result = await this.pool().query(
      `SELECT title, youtube_video_id, youtube_url, original_yandex_id, duration_seconds, count(*) AS requests
       FROM media_interactive_item
       WHERE account_id = $1 AND provider = 'youtube'
         AND status IN ('played', 'playing', 'queued') AND duration_seconds > 0
       GROUP BY title, youtube_video_id, youtube_url, original_yandex_id, duration_seconds
       ORDER BY count(*) DESC, max(id) DESC LIMIT 200`,
      [accountId],
    );
    return result.rows.map(row => ({
      title: String(row.title), videoId: String(row.youtube_video_id),
      watchUrl: String(row.youtube_url), durationSeconds: Number(row.duration_seconds),
      popularity: Number(row.requests), yandexId: row.original_yandex_id as string | null,
    }));
  }

  private async resolveOrder(
    accountId: number, input: string, settings: MediaInteractiveSettingsDto,
    playlists: boolean, maximum?: number,
  ) {
    const { musicProvider, maxPlaylistTracks, youtubeFallback } = settings;
    const known = musicProvider === 'youtube' && !extractYoutubeVideoId(input) && !process.env.YOUTUBE_DATA_API_KEY?.trim()
      ? await this.knownVideos(accountId) : [];
    const order = await resolveMusicOrder(input, musicProvider, playlists, maxPlaylistTracks, maximum, known);
    if (musicProvider === 'yandex' && youtubeFallback && order.kind !== 'rejected' &&
        order.tracks[0].durationSeconds === 0) {
      const saved = await this.knownVideos(accountId);
      if (order.tracks[0].videoId !== 'pending') {
        const cached = saved.find(v => v.yandexId === order.tracks[0].videoId &&
          (!maximum || v.durationSeconds <= maximum));
        if (cached) return {
          provider: 'youtube' as const, originalYandexId: cached.yandexId,
          order: { kind: 'queued' as const, tracks: [cached] },
        };
        return { provider: musicProvider, order };
      }
      const substitute = await resolveMusicOrder(input, 'youtube', false, 1, maximum, saved);
      if (substitute.kind === 'queued') return { provider: 'youtube' as const, order: substitute };
    }
    return { provider: musicProvider, order };
  }

  async recoverYandexPlayback(ucid: string, itemId: number) {
    if (!Number.isSafeInteger(itemId) || itemId < 1) throw new BadRequestException('Invalid item');
    const accountId = await this.database.getAccountIdByUcid(ucid);
    if (accountId === null || !await this.database.accountHasSubscriptionAccess(accountId)) {
      throw new NotFoundException();
    }
    const current = await this.pool().query(
      `SELECT i.*, s.youtube_fallback, s.max_viewer_track_duration_seconds
       FROM media_interactive_item i JOIN media_interactive_settings s ON s.account_id = i.account_id
       WHERE i.account_id = $1 AND i.id = $2 AND s.playing_item_id = i.id AND i.provider = 'yandex'
         AND i.status = 'playing' AND NOT s.playback_paused`,
      [accountId, itemId],
    );
    const row = current.rows[0];
    if (!row) return { status: 'stale' };
    const max = row.source === 'viewer' ? Number(row.max_viewer_track_duration_seconds) : undefined;
    if (row.youtube_fallback) {
      const saved = await this.knownVideos(accountId);
      let match = saved.find(v => v.yandexId === row.youtube_video_id && (!max || v.durationSeconds <= max));
      if (!match && row.title && !row.title.startsWith('Яндекс Музыка · №')) {
        const alternative = await resolveMusicOrder(row.title, 'youtube', false, 1, max, saved);
        if (alternative.kind === 'queued' && alternative.tracks[0].durationSeconds > 0) {
          match = { ...alternative.tracks[0], popularity: 0, yandexId: row.youtube_video_id };
        }
      }
      if (match) {
        const changed = await this.pool().query(
          `UPDATE media_interactive_item i SET original_yandex_id = i.youtube_video_id,
             provider = 'youtube', youtube_video_id = $3, youtube_url = $4, title = $5, duration_seconds = $6
           FROM media_interactive_settings s WHERE i.account_id = $1 AND i.id = $2 AND s.account_id = $1
             AND s.playing_item_id = i.id AND i.status = 'playing' AND i.provider = 'yandex'
             AND s.youtube_fallback AND NOT s.playback_paused`,
          [accountId, itemId, match.videoId, match.watchUrl, match.title, match.durationSeconds],
        );
        return { status: changed.rowCount ? 'switched' : 'stale' };
      }
    }
    // Preserve the original order and points. Moderators can supply a replacement in place.
    const pending = await this.pool().query(
      `WITH released AS (
         UPDATE media_interactive_settings s SET playing_item_id = NULL, deferred_queue_item_id = NULL,
           playback_failed_at = now()
         WHERE account_id = $1 AND playing_item_id = $2 AND NOT playback_paused
           AND EXISTS (SELECT 1 FROM media_interactive_item WHERE id = $2 AND provider = 'yandex'
                       AND status = 'playing' AND account_id = $1 FOR UPDATE)
         RETURNING account_id
       )
       UPDATE media_interactive_item i SET status = 'pending', reject_reason = 'player_unavailable'
       FROM released WHERE i.id = $2 AND i.account_id = released.account_id`,
      [accountId, itemId],
    );
    if (pending.rowCount) await this.maybeStartPlayback(accountId);
    return { status: pending.rowCount ? 'pending' : 'stale' };
  }

  async staffEnqueue(
    accountId: number,
    userId: number,
    body: { url: string; listKind: MediaInteractiveListKind },
  ): Promise<MediaInteractiveItemDto[]> {
    await this.requireMember(accountId, userId);
    const url = typeof body.url === 'string' ? body.url.trim() : '';
    if (!url) {
      throw new BadRequestException('url is required');
    }
    const listKind = body.listKind === 'backup' ? 'backup' : 'queue';
    const memberRow = await this.pool().query<{ name: string }>(
      `
        SELECT u.name FROM account_members am
        JOIN users u ON u.id = am.user_id
        WHERE am.account_id = $1 AND am.user_id = $2 AND am.is_active = true
      `,
      [accountId, userId],
    );
    const nick = memberRow.rows[0]?.name ?? 'Stream';

    const settingsRow = await this.ensureSettings(accountId);
    const { provider, order, originalYandexId } = await this.resolveOrder(accountId, url, this.formatSettings(settingsRow), true);
    if (order.kind === 'rejected') throw new BadRequestException(order.reason);
    const client = await this.pool().connect();
    const created: MediaInteractiveItemDto[] = [];
    try {
      await client.query('BEGIN');
      for (const meta of order.tracks) {
        created.push(
          await this.insertItem(client, {
            accountId,
            listKind,
            source: 'staff',
            provider,
            originalYandexId,
            status: order.kind,
            rejectReason: order.kind === 'pending' ? order.reason : undefined,
            meta,
            requesterNick: nick,
            pointsCharged: 0,
          }),
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    await this.onQueueItemAdded(accountId);
    return created;
  }

  private async onQueueItemAdded(accountId: number): Promise<void> {
    const settingsRow = await this.ensureSettings(accountId);
    const playingId = settingsRow.playing_item_id as number | null;
    const queueNext = await this.pickNextQueueItem(accountId);
    if (!queueNext) {
      if (!playingId) {
        await this.maybeStartPlayback(accountId);
      }
      return;
    }
    if (!playingId) {
      await this.startPlayingItem(accountId, queueNext, 'queue');
      return;
    }
    const playing = await this.pool().query(
      `SELECT list_kind FROM media_interactive_item WHERE id = $1`,
      [playingId],
    );
    const listKind = playing.rows[0]?.list_kind as string | undefined;
    if (listKind === 'backup') {
      await this.startPlayingItem(accountId, queueNext, 'queue');
    }
  }

  async handleKickRedemption(payload: {
    redemptionId: string;
    rewardId: string;
    broadcasterUserId: string;
    userInput: string;
    requesterNick: string;
    pointsCharged: number;
  }): Promise<
    | { kind: 'ok'; accountId: number; item: MediaInteractiveItemDto }
    | {
        kind: 'ignored';
        reason:
          | 'unknown_channel'
          | 'subscription_expired'
          | 'no_rewards_selected'
          | 'reward_not_mapped';
      }
  > {
    const accountId = await this.database.getAccountIdByKickChannelId(
      payload.broadcasterUserId,
    );
    if (!accountId) {
      return { kind: 'ignored', reason: 'unknown_channel' };
    }

    const hasSubscription =
      await this.database.accountHasSubscriptionAccess(accountId);
    if (!hasSubscription) {
      return { kind: 'ignored', reason: 'subscription_expired' };
    }

    const settingsRow = await this.ensureSettings(accountId);
    const kickRewardIds = this.readKickRewardIds(settingsRow.kick_reward_ids);
    if (kickRewardIds.length === 0) {
      return { kind: 'ignored', reason: 'no_rewards_selected' };
    }
    if (!kickRewardIds.includes(payload.rewardId)) {
      return { kind: 'ignored', reason: 'reward_not_mapped' };
    }

    const maxDuration = Number(settingsRow.max_viewer_track_duration_seconds);
    const viewerPlaylistsEnabled = Boolean(
      settingsRow.viewer_playlists_enabled ??
        MEDIA_INTERACTIVE_DEFAULTS.viewerPlaylistsEnabled,
    );
    const existing = await this.pool().query(
      `SELECT id FROM media_interactive_item WHERE kick_redemption_id = $1`,
      [payload.redemptionId],
    );
    if (existing.rows[0]) {
      const row = await this.pool().query(
        `SELECT * FROM media_interactive_item WHERE kick_redemption_id = $1`,
        [payload.redemptionId],
      );
      return {
        kind: 'ok',
        accountId,
        item: this.mapItem(row.rows[0]),
      };
    }

    const { provider, order, originalYandexId } = await this.resolveOrder(
      accountId, payload.userInput, this.formatSettings(settingsRow), viewerPlaylistsEnabled, maxDuration,
    );
    const client = await this.pool().connect();
    let firstItem: MediaInteractiveItemDto | undefined;
    try {
      await client.query('BEGIN');
      for (const meta of order.tracks) {
        const item = await this.insertItem(client, {
          accountId,
          listKind: 'queue',
          source: 'viewer',
          provider,
          originalYandexId,
          meta,
          requesterNick: payload.requesterNick,
          pointsCharged: firstItem ? 0 : payload.pointsCharged,
          kickRedemptionId: firstItem ? undefined : payload.redemptionId,
          status: order.kind,
          rejectReason: order.kind === 'queued' ? undefined : order.reason,
        });
        firstItem ??= item;
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    if (order.kind === 'queued') await this.onQueueItemAdded(accountId);
    return { kind: 'ok', accountId, item: firstItem! };
  }

  async confirmTrack(accountId: number, userId: number, itemId: number, url: string) {
    await this.requireMember(accountId, userId);
    const pending = await this.pool().query(
      `SELECT source, provider, youtube_video_id FROM media_interactive_item
       WHERE account_id = $1 AND id = $2 AND status = 'pending'`,
      [accountId, itemId],
    );
    const row = pending.rows[0];
    if (!row) throw new NotFoundException('order_unavailable');
    const link = typeof url === 'string' ? url.trim() : '';
    const settings = await this.ensureSettings(accountId);
    const switchProvider = row.provider === 'yandex' && settings.youtube_fallback && extractYoutubeVideoId(link);
    const provider = switchProvider ? 'youtube' : row.provider;
    if (provider === 'yandex' ? !parseYandexTrack(link) : !extractYoutubeVideoId(link)) {
      throw new BadRequestException('invalid_media_link');
    }
    const order = await resolveMusicOrder(link, provider, false, 1);
    if (order.kind !== 'queued') throw new BadRequestException('track_not_found');
    const meta = order.tracks[0];
    if (row.source === 'viewer' && meta.durationSeconds > Number(settings.max_viewer_track_duration_seconds)) {
      throw new BadRequestException('duration_exceeds_limit');
    }
    const result = await this.pool().query(
      `UPDATE media_interactive_item
       SET youtube_url = $1, youtube_video_id = $2, duration_seconds = $3,
           provider = $7, original_yandex_id = $8,
           title = COALESCE($4, title), status = 'queued', reject_reason = NULL
       WHERE account_id = $5 AND id = $6 AND status = 'pending'
       RETURNING id`,
      [meta.watchUrl, meta.videoId, meta.durationSeconds,
        meta.durationSeconds || switchProvider ? meta.title : null, accountId, itemId,
        provider, switchProvider && row.youtube_video_id !== 'pending' ? row.youtube_video_id : null],
    );
    if (!result.rowCount) throw new NotFoundException('order_unavailable');
    await this.onQueueItemAdded(accountId);
    return { ok: true };
  }

  async reorderItems(
    accountId: number,
    userId: number,
    listKind: MediaInteractiveListKind,
    orderedIds: number[],
  ): Promise<MediaInteractiveItemDto[]> {
    await this.requireMember(accountId, userId);
    const client = await this.pool().connect();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < orderedIds.length; i++) {
        await client.query(
          `
            UPDATE media_interactive_item
            SET sort_order = $1
            WHERE id = $2 AND account_id = $3 AND list_kind = $4
          `,
          [i, orderedIds[i], accountId, listKind],
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    return this.listItems(accountId, userId, listKind);
  }

  async removeItem(
    accountId: number,
    userId: number,
    itemId: number,
  ): Promise<void> {
    await this.requireMember(accountId, userId);
    await this.pool().query(
      `
        DELETE FROM media_interactive_item
        WHERE id = $1 AND account_id = $2 AND status != 'playing'
      `,
      [itemId, accountId],
    );
  }

  private async pickNextQueueItem(accountId: number) {
    const result = await this.pool().query(
      `
        SELECT * FROM media_interactive_item
        WHERE account_id = $1 AND list_kind = 'queue' AND status = 'queued'
        ORDER BY sort_order ASC, id ASC
        LIMIT 1
      `,
      [accountId],
    );
    return result.rows[0] ?? null;
  }

  private async pickNextBackupItem(accountId: number) {
    const result = await this.pool().query(
      `
        SELECT * FROM media_interactive_item
        WHERE account_id = $1 AND list_kind = 'backup'
          AND status IN ('queued', 'playing')
        ORDER BY sort_order ASC, id ASC
        LIMIT 1
      `,
      [accountId],
    );
    return result.rows[0] ?? null;
  }

  async maybeStartPlayback(accountId: number): Promise<void> {
    const settingsRow = await this.ensureSettings(accountId);
    if (settingsRow.playing_item_id) {
      return;
    }

    const queueNext = await this.pickNextQueueItem(accountId);
    if (queueNext) {
      await this.startPlayingItem(accountId, queueNext, 'queue');
      return;
    }

    const backupNext = await this.pickNextBackupItem(accountId);
    if (backupNext) {
      await this.startPlayingItem(accountId, backupNext, 'backup');
    }
  }

  private async startPlayingItem(
    accountId: number,
    row: Record<string, unknown>,
    source: 'queue' | 'backup',
  ) {
    const settingsRow = await this.ensureSettings(accountId);
    const cutover = settingsRow.backup_cutover as MediaInteractiveBackupCutover;
    const currentPlayingId = settingsRow.playing_item_id as number | null;
    const activeSource = settingsRow.active_source as string;

    if (
      source === 'queue' &&
      activeSource === 'backup' &&
      currentPlayingId &&
      cutover === 'finish_current_track'
    ) {
      await this.pool().query(
        `
          UPDATE media_interactive_settings
          SET deferred_queue_item_id = $1, updated_at = now()
          WHERE account_id = $2
        `,
        [row.id, accountId],
      );
      return;
    }

    if (currentPlayingId) {
      await this.pool().query(
        `
          UPDATE media_interactive_item
          SET status = 'played'
          WHERE id = $1 AND status = 'playing'
        `,
        [currentPlayingId],
      );
    }

    await this.pool().query(
      `UPDATE media_interactive_item SET status = 'playing' WHERE id = $1`,
      [row.id],
    );
    await this.pool().query(
      `
        UPDATE media_interactive_settings
        SET playing_item_id = $1, active_source = $2, playback_paused = false,
            deferred_queue_item_id = NULL, updated_at = now()
        WHERE account_id = $3
      `,
      [row.id, source, accountId],
    );
  }

  async pause(accountId: number, userId: number, paused: boolean) {
    await this.requireMember(accountId, userId);
    await this.ensureSettings(accountId);
    await this.pool().query(
      `
        UPDATE media_interactive_settings
        SET playback_paused = $1, updated_at = now()
        WHERE account_id = $2
      `,
      [paused, accountId],
    );
  }

  async skip(accountId: number, userId: number) {
    await this.requireMember(accountId, userId);
    const settingsRow = await this.ensureSettings(accountId);
    const playingId = settingsRow.playing_item_id as number | null;
    if (!playingId) {
      return;
    }

    await this.pool().query(
      `UPDATE media_interactive_item SET status = 'skipped' WHERE id = $1`,
      [playingId],
    );
    await this.pool().query(
      `
        UPDATE media_interactive_settings
        SET playing_item_id = NULL, updated_at = now()
        WHERE account_id = $1
      `,
      [accountId],
    );
    await this.maybeStartPlayback(accountId);
  }

  async completeCurrentAndAdvance(accountId: number, itemId: number, failed = false, provider?: MusicProvider) {
    // Claim exactly this order, even if OBS and a preview finish together.
    const updated = await this.pool().query(
      `WITH finished AS (
         UPDATE media_interactive_settings
         SET playing_item_id = NULL, deferred_queue_item_id = NULL, updated_at = now(),
             playback_failed_at = CASE WHEN $3 = 'failed' THEN now() ELSE NULL END
         WHERE account_id = $1 AND playing_item_id = $2
           AND EXISTS (SELECT 1 FROM media_interactive_item WHERE id = $2 AND provider = COALESCE($5, provider) FOR UPDATE)
         RETURNING account_id
       )
       UPDATE media_interactive_item AS item
       SET status = $3, reject_reason = $4
       FROM finished
       WHERE item.id = $2 AND item.account_id = finished.account_id`,
      [accountId, itemId, failed ? 'failed' : 'played', failed ? 'playback_failed' : null, provider ?? null],
    );
    if (updated.rowCount) await this.maybeStartPlayback(accountId);
  }

  async getRejectedOrders(accountId: number, userId: number) {
    await this.requireMember(accountId, userId);
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const result = await this.pool().query(
      `
        SELECT
          id,
          title,
          requester_nick AS "requesterNick",
          points_charged AS "pointsCharged",
          reject_reason AS "rejectReason",
          created_at AS "createdAt"
        FROM media_interactive_item
        WHERE account_id = $1
          AND source = 'viewer'
          AND status IN ('rejected', 'failed')
          AND created_at >= $2
        ORDER BY created_at DESC
        LIMIT 500
      `,
      [accountId, since.toISOString()],
    );

    return {
      scope: 'rolling_24h' as const,
      items: result.rows.map((row) => ({
        id: Number(row.id),
        title: String(row.title ?? ''),
        requesterNick: String(row.requesterNick ?? ''),
        pointsCharged: Number(row.pointsCharged ?? 0),
        rejectReason: row.rejectReason ? String(row.rejectReason) : null,
        createdAt: new Date(row.createdAt as string | Date).toISOString(),
      })),
    };
  }

  async getBurnedPoints(accountId: number, userId: number) {
    await this.requireMember(accountId, userId);
    const periodStart = new Date();
    periodStart.setUTCHours(0, 0, 0, 0);
    periodStart.setUTCDate(periodStart.getUTCDate() - 29);
    const periodStartIso = periodStart.toISOString();

    const viewerFilter = `
      account_id = $1 AND source = 'viewer' AND created_at >= $2
    `;

    const [totalsResult, dailyResult] = await Promise.all([
      this.pool().query(
        `
          SELECT
            COALESCE(SUM(points_charged), 0)::int AS total,
            COUNT(*)::int AS order_count
          FROM media_interactive_item
          WHERE ${viewerFilter}
        `,
        [accountId, periodStartIso],
      ),
      this.pool().query(
        `
          SELECT
            (created_at AT TIME ZONE 'UTC')::date AS day,
            COALESCE(SUM(points_charged), 0)::int AS burned_total,
            COUNT(*)::int AS order_count
          FROM media_interactive_item
          WHERE ${viewerFilter}
          GROUP BY day
          ORDER BY day ASC
        `,
        [accountId, periodStartIso],
      ),
    ]);

    const totalsRow = totalsResult.rows[0];
    const dailyByDate = new Map<string, { burnedTotal: number; orderCount: number }>();
    for (const row of dailyResult.rows) {
      const day =
        row.day instanceof Date
          ? row.day.toISOString().slice(0, 10)
          : String(row.day).slice(0, 10);
      dailyByDate.set(day, {
        burnedTotal: Number(row.burned_total ?? 0),
        orderCount: Number(row.order_count ?? 0),
      });
    }

    const dailySeries: Array<{
      date: string;
      burnedTotal: number;
      orderCount: number;
    }> = [];
    const cursor = new Date(periodStart);
    for (let i = 0; i < 30; i += 1) {
      const date = cursor.toISOString().slice(0, 10);
      const bucket = dailyByDate.get(date);
      dailySeries.push({
        date,
        burnedTotal: bucket?.burnedTotal ?? 0,
        orderCount: bucket?.orderCount ?? 0,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    const periodEnd = dailySeries[dailySeries.length - 1]?.date ?? periodStartIso.slice(0, 10);

    return {
      burnedTotal: Number(totalsRow?.total ?? 0),
      orderCount: Number(totalsRow?.order_count ?? 0),
      scope: 'rolling_30d' as const,
      periodStart: periodStartIso.slice(0, 10),
      periodEnd,
      dailySeries,
    };
  }

  async completePlaybackByUcid(ucid: string, itemId: number, failed: boolean, provider?: MusicProvider): Promise<{ ok: boolean }> {
    const accountId = await this.database.getAccountIdByUcid(ucid);
    if (accountId === null) {
      return { ok: false };
    }
    if (!Number.isSafeInteger(itemId) || itemId <= 0) {
      throw new BadRequestException('itemId is required');
    }
    await this.completeCurrentAndAdvance(accountId, itemId, failed, provider);
    return { ok: true };
  }

  async getPublicWidgetByUcid(ucid: string, client?: 'obs' | 'preview') {
    const accountId = await this.database.getAccountIdByUcid(ucid);
    if (accountId === null) {
      throw new NotFoundException({ status: 'not_found' });
    }

    const hasAccess = await this.database.accountHasSubscriptionAccess(accountId);
    if (!hasAccess) {
      return { status: 'unavailable' as const, reason: 'subscription_expired' as const };
    }

    await this.maybeStartPlayback(accountId);
    const settingsRow = await this.ensureSettings(accountId);
    // Only polls from the overlay count. Link previews without this header don't.
    if (client) {
      const field = client === 'obs' ? 'obs_seen_at' : 'preview_seen_at';
      await this.pool().query(
        `UPDATE media_interactive_settings SET ${field} = now()
         WHERE account_id = $1 AND (${field} IS NULL OR ${field} < now() - interval '4 seconds')`,
        [accountId],
      );
    }
    const settings = this.formatSettings(settingsRow);
    let nowPlaying: MediaInteractiveItemDto | null = null;
    if (settings.playingItemId) {
      const playing = await this.pool().query(
        `SELECT * FROM media_interactive_item WHERE id = $1`,
        [settings.playingItemId],
      );
      if (playing.rows[0]) {
        nowPlaying = this.mapItem(playing.rows[0]);
      }
    }

    const deferredId = settingsRow.deferred_queue_item_id as number | null;

    return {
      status: 'active' as const,
      settings: {
        volume: settings.volume,
        showVideo: settings.showVideo,
        overlayWidth: settings.overlayWidth,
        overlayHeight: settings.overlayHeight,
        audioOverlayWidth: settings.audioOverlayWidth,
        backupCutover: settings.backupCutover,
      },
      playback: {
        paused: settings.playbackPaused,
        activeSource: settings.activeSource,
        nowPlaying,
        deferredQueueItemId: deferredId,
      },
    };
  }
}
