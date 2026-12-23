import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseYandexTrack, resolveMusicOrder } from './music-order.js';

const track = { id: 123, title: 'Группа крови', artists: [{ name: 'Кино' }], albums: [{ id: 42 }], durationMs: 260001 };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('music orders', () => {
  it('strips sharing parameters and accepts only known track URLs', () => {
    expect(parseYandexTrack('https://music.yandex.ru/album/42/track/123?utm_source=share')).toEqual({
      id: '123', url: 'https://music.yandex.ru/album/42/track/123',
    });
    expect(parseYandexTrack('music.yandex.kz/track/123')).toMatchObject({ id: '123' });
    expect(parseYandexTrack('https://music.yandex.ru.example.org/track/123')).toBeNull();
  });

  it('uses the first available Yandex result for a title and checks duration', async () => {
    const fetch = vi.fn(async () => Response.json({
      result: { tracks: { results: [{ ...track, available: false, id: 1 }, track] } },
    }));
    vi.stubGlobal('fetch', fetch);
    const order = await resolveMusicOrder('Кино — Группа крови', 'yandex', false, 1, 300);
    expect(order).toEqual({ kind: 'queued', tracks: [{
      videoId: '123', watchUrl: 'https://music.yandex.ru/album/42/track/123',
      durationSeconds: 261, title: 'Кино — Группа крови',
    }] });
    expect(await resolveMusicOrder('Кино', 'yandex', false, 1, 260))
      .toMatchObject({ kind: 'rejected', reason: 'duration_exceeds_limit' });
  });

  it('validates a direct Yandex track against the supplied ID', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ result: [track] }));
    expect(await resolveMusicOrder('https://music.yandex.ru/track/123', 'yandex', false, 1, 300))
      .toMatchObject({ kind: 'queued', tracks: [{ videoId: '123' }] });
    expect(await resolveMusicOrder('https://music.yandex.ru/track/456', 'yandex', false, 1))
      .toMatchObject({ kind: 'rejected', reason: 'track_not_found' });
  });

  it('does not silently waive the duration limit when the catalogue is unavailable', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 451 }));
    const link = 'https://music.yandex.ru/track/123';
    for (const input of ['Кино', link]) {
      expect(await resolveMusicOrder(input, 'yandex', false, 1, 600))
        .toMatchObject({ kind: 'pending', reason: 'catalog_unavailable' });
    }
    expect(await resolveMusicOrder(link, 'yandex', false, 1)).toMatchObject({ kind: 'queued' });
  });

  it('rejects links from the wrong provider or an arbitrary host before any request', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    expect(await resolveMusicOrder('https://youtu.be/abcdefghijk', 'yandex', false, 1))
      .toMatchObject({ kind: 'rejected', reason: 'yandex_only' });
    expect(await resolveMusicOrder('https://music.yandex.ru/track/123', 'youtube', false, 1))
      .toMatchObject({ kind: 'rejected', reason: 'youtube_only' });
    expect(await resolveMusicOrder('https://bad.example/playlist?list=PLx', 'youtube', true, 10))
      .toMatchObject({ kind: 'rejected' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('keeps a YouTube request for manual confirmation when search has no key', async () => {
    vi.stubEnv('YOUTUBE_DATA_API_KEY', '');
    vi.stubGlobal('fetch', async () => Response.json({ data: [] }));
    expect(await resolveMusicOrder('Song', 'youtube', false, 1))
      .toMatchObject({ kind: 'pending', tracks: [{ title: 'Song' }] });
  });

  it('uses YouTube search only in YouTube mode and keeps direct links', async () => {
    vi.stubEnv('YOUTUBE_DATA_API_KEY', 'test');
    const fetch = vi.fn(async (url: string) => {
      if (url.startsWith('https://www.googleapis.com/youtube/v3/videos')) {
        return Response.json({ items: [{
          id: 'abcdefghijk', snippet: { title: 'Song' }, contentDetails: { duration: 'PT1M30S' },
        }] });
      }
      if (url.startsWith('https://www.googleapis.com/')) {
        return Response.json({ items: [{ id: { videoId: 'abcdefghijk' } }] });
      }
      if (url.includes('/oembed')) return Response.json({ title: 'Song' });
      return new Response('{"lengthSeconds":"90"}');
    });
    vi.stubGlobal('fetch', fetch);
    for (const input of ['Song', 'https://youtu.be/abcdefghijk']) {
      expect(await resolveMusicOrder(input, 'youtube', false, 1, 120))
        .toMatchObject({ kind: 'queued', tracks: [{ videoId: 'abcdefghijk', durationSeconds: 90 }] });
    }
    expect(fetch.mock.calls.filter(([url]) => url.includes('/v3/search'))).toHaveLength(1);
  });
});
