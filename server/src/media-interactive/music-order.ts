import {
  expandYoutubePlaylistVideoIds,
  fetchYoutubeVideoMetadata,
  type YoutubeVideoMetadata,
} from './youtube-metadata.js';
import {
  extractPlaylistId,
  extractYoutubeVideoId,
  normalizeYoutubeWatchUrl,
} from './youtube-url.js';

import { bestSong } from './song-match.js';
import { searchYoutube } from './youtube-search.js';

export type MusicProvider = 'youtube' | 'yandex';
type Track = YoutubeVideoMetadata;
export type Result =
  | { kind: 'queued'; tracks: Track[] }
  | { kind: 'pending' | 'rejected'; tracks: [Track]; reason: string };

type YandexTrack = {
  id: string | number;
  title: string;
  version?: string;
  artists?: { name: string }[];
  albums?: { id: string | number }[];
  durationMs?: number;
  available?: boolean;
  popularity?: number;
  rank?: number;
};

const idPattern = /^[1-9]\d{0,14}$/;
const musicBase = 'https://music.yandex.ru';

function yandexUrl(id: string, album?: string) {
  return musicBase + (album ? '/album/' + album : '') + '/track/' + id;
}

export function parseYandexTrack(input: string) {
  const match = input.match(/^(?:https?:\/\/)?music\.yandex\.(?:ru|com|by|kz|uz)\/(?:album\/([1-9]\d{0,14})\/)?track\/([1-9]\d{0,14})\/?(?:[?#]\S*)?$/i);
  if (!match) return null;
  return { id: match[2], url: yandexUrl(match[2], match[1]) };
}

async function lookupYandex(query: string, id?: string, maxSeconds?: number): Promise<YandexTrack | null> {
  const url = new URL(id ? '/tracks/' + id : '/search', 'https://api.music.yandex.net');
  if (!id) {
    url.searchParams.set('text', query);
    url.searchParams.set('type', 'track');
    url.searchParams.set('page', '0');
  }
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
    headers: { Accept: 'application/json' },
  });
  if (response.status === 404 && id) return null;
  if (!response.ok) throw new Error('Catalog unavailable');
  const data = await response.json() as {
    result?: YandexTrack[] | { tracks?: { results?: YandexTrack[] }; total?: number };
  };
  if (!data.result) throw new Error('Missing catalog response');
  const tracks = Array.isArray(data.result) ? data.result : data.result.tracks?.results;
  if (!Array.isArray(tracks)) {
    if (!id) return null;
    throw new Error('Missing track data');
  }
  const eligible = tracks.filter(track => idPattern.test(String(track.id)) &&
    (!id || String(track.id) === id) && track.title && track.available !== false);
  if (id) return eligible[0] ?? null;
  const candidates = eligible.slice(0, 25).map(track => ({
    track,
    title: [track.title, track.version].filter(Boolean).join(' '),
    artist: track.artists?.map(artist => artist.name).join(' '),
    popularity: track.popularity ?? track.rank,
  }));
  const withinLimit = candidates.filter(({ track }) =>
    !maxSeconds || (track.durationMs && track.durationMs <= maxSeconds * 1000));
  return (bestSong(query, withinLimit) ?? bestSong(query, candidates))?.track ?? null;
}

function placeholder(title: string, videoId = 'invalid', watchUrl = ''): Track {
  return { title: title.slice(0, 256), videoId, watchUrl, durationSeconds: 0 };
}

async function resolveYandex(input: string, maxSeconds?: number): Promise<Result> {
  const link = parseYandexTrack(input);
  const original = link
    ? placeholder('Яндекс Музыка · №' + link.id, link.id, link.url)
    : placeholder(input, 'pending', musicBase + '/search?text=' + encodeURIComponent(input));
  let track: YandexTrack | null;
  try {
    track = await lookupYandex(input, link?.id, maxSeconds);
  } catch {
    // A moderator may explicitly approve an unverified link. Never silently
    // waive a viewer's duration limit when the catalogue cannot be reached.
    if (link && maxSeconds === undefined) return { kind: 'queued', tracks: [original] };
    return { kind: 'pending', tracks: [original], reason: 'catalog_unavailable' };
  }
  if (!track) return { kind: 'rejected', tracks: [original], reason: 'track_not_found' };

  const artists = track.artists?.map(artist => artist.name).filter(Boolean).join(', ');
  const name = track.version ? track.title + ' (' + track.version + ')' : track.title;
  const album = String(track.albums?.[0]?.id ?? '');
  const meta = {
    videoId: String(track.id),
    watchUrl: yandexUrl(String(track.id), idPattern.test(album) ? album : undefined),
    title: artists ? artists + ' — ' + name : name,
    durationSeconds: track.durationMs && track.durationMs > 0 ? Math.ceil(track.durationMs / 1000) : 0,
  };
  if (maxSeconds !== undefined && !meta.durationSeconds) {
    return { kind: 'pending', tracks: [meta], reason: 'duration_unknown' };
  }
  if (maxSeconds !== undefined && meta.durationSeconds > maxSeconds) {
    return { kind: 'rejected', tracks: [meta], reason: 'duration_exceeds_limit' };
  }
  return { kind: 'queued', tracks: [meta] };
}

export async function resolveMusicOrder(
  raw: string,
  provider: MusicProvider,
  allowPlaylist: boolean,
  limit: number,
  maxSeconds?: number,
  knownVideos: Track[] = [],
): Promise<Result> {
  const input = typeof raw === 'string' ? raw.trim() : '';
  const invalid: Result = {
    kind: 'rejected', tracks: [placeholder(input)], reason: 'invalid_media_input',
  };
  if (!input || input.length > 2048) return invalid;
  const isLink = /(?:[a-z][\w+.-]*:\/\/|^\/\/|(?:^|\s)(?:[\w-]+\.)+[a-z]{2,}(?:[/?#]|$))/i.test(input);
  const yandex = parseYandexTrack(input);
  if (!isLink) {
    if (input.length > 200) return invalid;
    if (provider === 'yandex') return resolveYandex(input, maxSeconds);
    try {
      const saved = bestSong(input, knownVideos.filter(video => !maxSeconds ||
        (video.durationSeconds && video.durationSeconds <= maxSeconds)));
      const match = saved ?? await searchYoutube(input, maxSeconds);
      if (!match) return { ...invalid, reason: 'track_not_found' };
      if (match.durationSeconds) return { kind: 'queued', tracks: [match] };
      const meta = await fetchYoutubeVideoMetadata(match.watchUrl);
      if (meta && (!maxSeconds || (meta.durationSeconds && meta.durationSeconds <= maxSeconds))) {
        return { kind: 'queued', tracks: [{ ...meta, title: match.title }] };
      }
      if (meta && maxSeconds && meta.durationSeconds > maxSeconds) {
        return { kind: 'rejected', tracks: [meta], reason: 'duration_exceeds_limit' };
      }
      return { kind: 'pending', tracks: [match], reason: 'duration_unknown' };
    } catch {
      const search = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(input);
      return { kind: 'pending', tracks: [placeholder(input, 'pending', search)], reason: 'catalog_unavailable' };
    }
  }
  if (yandex) {
    return provider === 'yandex'
      ? resolveYandex(input, maxSeconds)
      : { ...invalid, reason: 'youtube_only' };
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : 'https://' + input);
  } catch {
    return invalid;
  }
  if (!/^(?:www\.|m\.|music\.)?youtube\.com$|^youtu\.be$/.test(url.hostname)) return invalid;
  if (provider !== 'youtube') return { ...invalid, reason: 'yandex_only' };
  const singleId = extractYoutubeVideoId(url.href);
  const playlist = extractPlaylistId(url.href);
  let ids: string[] = [];
  if (playlist && allowPlaylist) ids = await expandYoutubePlaylistVideoIds(url.href, limit);
  if (!ids.length && singleId) ids = [singleId];
  if (!ids.length && playlist && !allowPlaylist) return { ...invalid, reason: 'playlists_disabled' };
  const tracks: Track[] = [];
  let tooLong: Track | undefined;
  for (const id of ids) {
    const meta = await fetchYoutubeVideoMetadata(normalizeYoutubeWatchUrl(id));
    if (!meta) continue;
    if (maxSeconds !== undefined && meta.durationSeconds > maxSeconds) tooLong ??= meta;
    else tracks.push(meta);
  }
  if (tracks.length) return { kind: 'queued', tracks };
  if (tooLong) return { kind: 'rejected', tracks: [tooLong], reason: 'duration_exceeds_limit' };
  return invalid;
}
