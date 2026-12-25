import { MdConstants } from '../src/data/network/mangadex/constants';
import { createMangaDexClient } from '../src/data/network/mangadex/mangaDexClient';
import {
  buildUrl,
  createHttpClient,
  type FetchLike,
} from '../src/data/network/httpClient';
import { createTokenBucketRateLimiter } from '../src/data/network/rateLimiter';

describe('network layer', () => {
  test('buildUrl handles arrays, undefined values, and existing query strings', () => {
    const url = buildUrl('https://api.mangadex.org/', '/manga?foo=bar', {
      title: 'one piece',
      'contentRating[]': ['safe', 'suggestive'],
      unused: undefined,
    });

    expect(url).toBe(
      'https://api.mangadex.org/manga?foo=bar&title=one%20piece&contentRating%5B%5D=safe&contentRating%5B%5D=suggestive',
    );
  });

  test('token bucket refills after interval', async () => {
    let clock = 0;
    const sleeps: number[] = [];
    const limiter = createTokenBucketRateLimiter({
      capacity: 2,
      refillPeriodMs: 1000,
      now: () => clock,
      sleep: async ms => {
        sleeps.push(ms);
        clock += ms;
      },
    });

    await limiter.acquire();
    await limiter.acquire();
    await limiter.acquire();

    expect(sleeps).toEqual([1000]);
  });

  test('httpClient maps HTTP errors and JSON parse errors', async () => {
    const makeFetch =
      (
        status: number,
        statusText: string,
        jsonFn: () => Promise<unknown>,
      ): FetchLike =>
      async () => ({
        ok: status >= 200 && status < 300,
        status,
        statusText,
        json: jsonFn,
        text: async () => '',
      });

    const authClient = createHttpClient({
      baseUrl: MdConstants.api.baseUrl,
      fetchImpl: makeFetch(401, 'Unauthorized', async () => ({})),
    });
    const authRes = await authClient.getJson('/manga');
    expect(authRes.isErr() && authRes.error.kind).toBe('auth');

    const rateClient = createHttpClient({
      baseUrl: MdConstants.api.baseUrl,
      fetchImpl: makeFetch(429, 'Too Many Requests', async () => ({})),
    });
    const rateRes = await rateClient.getJson('/manga');
    expect(rateRes.isErr() && rateRes.error.kind).toBe('rate_limit');

    const badJsonClient = createHttpClient({
      baseUrl: MdConstants.api.baseUrl,
      fetchImpl: makeFetch(200, 'OK', async () => {
        throw new SyntaxError('invalid json');
      }),
    });
    const badJsonRes = await badJsonClient.getJson('/manga');
    expect(badJsonRes.isErr() && badJsonRes.error.kind).toBe('parse');
  });

  test('mangaDexClient builds expected search, viewManga, and viewChapters requests', async () => {
    const requestedUrls: string[] = [];
    const fetchImpl: FetchLike = async input => {
      requestedUrls.push(input);
      return {
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ result: 'ok', data: [] }),
        text: async () => '',
      };
    };

    const http = createHttpClient({
      baseUrl: MdConstants.api.baseUrl,
      fetchImpl,
    });
    const client = createMangaDexClient(http);

    await client.searchManga({
      title: 'yotsuba',
      translatedLanguages: ['en'],
      sortBy: MdConstants.sort.followCount,
    });
    await client.viewManga('manga-123');
    await client.viewChapters('manga-123', ['en'], {
      includeUnavailable: true,
      offset: 500,
    });
    await client.getSeasonalList();

    expect(requestedUrls[0]).toContain('/manga?');
    expect(requestedUrls[0]).toContain('title=yotsuba');
    expect(requestedUrls[0]).toContain('order%5BfollowedCount%5D=desc');
    expect(requestedUrls[1]).toContain('/manga/manga-123?');
    expect(requestedUrls[2]).toContain('/manga/manga-123/feed?');
    expect(requestedUrls[2]).toContain('includeUnavailable=1');
    expect(requestedUrls[2]).toContain('offset=500');
    expect(requestedUrls[3]).toBe(MdConstants.seasonalApi);
  });
});
