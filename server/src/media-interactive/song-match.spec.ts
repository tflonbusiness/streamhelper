import { afterEach, describe, expect, it, vi } from 'vitest';
import { bestSong } from './song-match.js';
import { resolveMusicOrder } from './music-order.js';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('music selection', () => {
  const songs = [
    { title: 'Капитал (кавер)', artist: 'Ляпис Трубецкой', popularity: 40000000 },
    { title: 'Капитал', artist: 'Ляпис Трубецкой', popularity: 200 },
    { title: 'Капитал', artist: 'Ляпис Трубецкой', popularity: 2000000 },
    { title: 'Вместо капитала', artist: 'Другая группа', popularity: 80000000 },
  ];
  it.each(['капитал', 'капитла', 'Капитал ляпис', 'Ляпис трубецкой капитл'])(
    'matches a likely original for %s', query => expect(bestSong(query, songs)).toBe(songs[2]),
  );
  it('respects explicit versions and rejects unrelated candidates', () => {
    expect(bestSong('капитал кавер', songs)).toBe(songs[0]);
    expect(bestSong('чужая песня', songs)).toBeNull();
    expect(bestSong('...', songs)).toBeNull();
  });
  it('uses the channel catalogue without network access', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const saved = { title: 'Ляпис Трубецкой — Капитал', durationSeconds: 198,
      videoId: 'abcdefghijk', watchUrl: 'https://youtu.be/abcdefghijk' };
    expect(await resolveMusicOrder('Капитал ляпс', 'youtube', false, 1, 200, [saved]))
      .toEqual({ kind: 'queued', tracks: [saved] });
    expect(fetch).not.toHaveBeenCalled();
  });
  it('filters blocked videos before comparing view counts', async () => {
    vi.stubEnv('YOUTUBE_DATA_API_KEY', 'example');
    const items = ['aaaaa111111', 'bbbbb222222', 'ccccc333333'].map((id, i) => ({
      id, snippet: { title: 'Example song' }, statistics: { viewCount: [1000, 9000000, 50000000][i] },
      status: { embeddable: i !== 2 }, contentDetails: { duration: 'PT3M14S' },
    }));
    vi.stubGlobal('fetch', async (url: string) => Response.json({
      items: url.includes('/search?') ? items.map(({ id }) => ({ id: { videoId: id } })) : items,
    }));
    expect(await resolveMusicOrder('exampel song', 'youtube', false, 1, 200))
      .toMatchObject({ kind: 'queued', tracks: [{ videoId: items[1].id, durationSeconds: 194 }] });
  });
});
