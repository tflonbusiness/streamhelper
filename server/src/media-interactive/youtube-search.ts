import { bestSong } from './song-match.js';
import { extractYoutubeVideoId, normalizeYoutubeWatchUrl } from './youtube-url.js';
import type { YoutubeVideoMetadata } from './youtube-metadata.js';

type Video = {
  id: string;
  snippet?: { title: string; channelTitle?: string };
  statistics?: { viewCount?: string };
  status?: { embeddable?: boolean };
  contentDetails?: { duration?: string };
};

async function readJson<T>(url: URL, key?: string): Promise<T> {
  const response = await fetch(url.href, {
    headers: key ? { 'X-Goog-Api-Key': key } : {},
    redirect: 'error',
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) throw new Error('Music search unavailable');
  return response.json() as Promise<T>;
}

function duration(value?: string) {
  const parts = value?.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  return parts ? Number(parts[1] || 0) * 3600 + Number(parts[2] || 0) * 60 + Number(parts[3] || 0) : 0;
}

async function fromYoutube(query: string, key: string, limit?: number) {
  const search = new URL('https://www.googleapis.com/youtube/v3/search');
  search.search = new URLSearchParams({
    part: 'snippet', q: query, type: 'video', videoEmbeddable: 'true',
    maxResults: '12', videoCategoryId: '10',
  }).toString();
  const data = await readJson<{ items?: { id: { videoId: string } }[] }>(search, key);
  const ids = data.items?.map(item => item.id.videoId).filter(id => /^[\w-]{11}$/.test(id));
  if (!ids?.length) return null;
  const details = new URL('https://www.googleapis.com/youtube/v3/videos');
  details.search = new URLSearchParams({
    part: 'snippet,statistics,contentDetails,status', id: ids.join(','),
  }).toString();
  const result = await readJson<{ items?: Video[] }>(details, key);
  const candidates = (result.items ?? []).flatMap(video => {
    const seconds = duration(video.contentDetails?.duration);
    if (!video.snippet?.title || !ids.includes(video.id) || !seconds ||
        video.status?.embeddable === false || (limit && seconds > limit)) return [];
    return [{
      title: video.snippet.title,
      artist: video.snippet.channelTitle,
      videoId: video.id,
      durationSeconds: seconds,
      popularity: Number(video.statistics?.viewCount) || 0,
    }];
  });
  return bestSong(query, candidates);
}

// A small music-video index is available for local development without Google credentials.
// Use the catalogue only for metadata. Playback always uses the YouTube iframe.
async function fromMusicIndex(query: string, limit?: number) {
  const key = process.env.AUDIODB_API_KEY?.trim() ||
    (process.env.NODE_ENV === 'production' ? '' : '123');
  if (!key) return null;
  const search = new URL('https://api.deezer.com/search');
  search.searchParams.set('q', query);
  search.searchParams.set('limit', '15');
  type Song = { title: string; artist: { name: string }; duration: number; rank: number };
  const songs = await readJson<{ data?: Song[] }>(search);
  const match = bestSong(query, (songs.data ?? [])
    .filter(song => song.title && song.artist?.name && (!limit || song.duration <= limit))
    .map(song => ({ title: song.title, artist: song.artist.name, popularity: song.rank })));
  if (!match) return null;
  const links = new URL('https://www.theaudiodb.com/api/v1/json/' + encodeURIComponent(key) + '/searchtrack.php');
  links.searchParams.set('s', match.artist);
  links.searchParams.set('t', match.title);
  type Link = { strMusicVid?: string; strArtist: string; strTrack: string; intDuration?: string };
  const result = await readJson<{ track?: Link[] }>(links);
  const candidates = (result.track ?? []).flatMap(track => {
    const videoId = extractYoutubeVideoId(track.strMusicVid ?? '');
    if (!videoId || !track.strArtist || !track.strTrack) return [];
    return [{ videoId, title: track.strTrack, artist: track.strArtist }];
  });
  const video = bestSong(match.artist + ' ' + match.title, candidates);
  if (!video) return null;
  return { ...video, title: video.artist + ' — ' + video.title, durationSeconds: 0 };
}

export async function searchYoutube(query: string, maxSeconds?: number): Promise<YoutubeVideoMetadata | null> {
  const key = process.env.YOUTUBE_DATA_API_KEY?.trim();
  const result = key ? await fromYoutube(query, key, maxSeconds) : await fromMusicIndex(query, maxSeconds);
  if (!result) {
    if (!key) throw new Error('No matching video in the music index');
    return null;
  }
  return {
    videoId: result.videoId, title: result.title, durationSeconds: result.durationSeconds,
    watchUrl: normalizeYoutubeWatchUrl(result.videoId),
  };
}
