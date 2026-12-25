import { parseDeepLink } from '../src/navigation/deepLinks';
import {
  filterSettingsSections,
  SETTINGS_SECTIONS,
} from '../src/screens/settings/settingsRegistry';
import { computeLibraryStats } from '../src/screens/stats/statsCalculator';

describe('deep links, stats, and settings registry', () => {
  test('parseDeepLink handles MangaDex, trackers, and OAuth callbacks', () => {
    expect(
      parseDeepLink('https://mangadex.org/title/abc-123/some-slug'),
    ).toEqual({
      type: 'manga',
      id: 'abc-123',
    });
    expect(parseDeepLink('https://mangadex.org/chapter/ch-9')).toEqual({
      type: 'chapter',
      id: 'ch-9',
    });
    expect(parseDeepLink('https://anilist.co/manga/12345')).toEqual({
      type: 'tracker_manga',
      tracker: 'anilist',
      id: '12345',
    });
    expect(parseDeepLink('neko://mangadex-auth-debug?code=xyz')).toEqual({
      type: 'oauth_callback',
      provider: 'mangadex',
      code: 'xyz',
      rawUrl: 'neko://mangadex-auth-debug?code=xyz',
    });
    expect(parseDeepLink('neko://anilist-auth?code=abc')).toEqual({
      type: 'oauth_callback',
      provider: 'anilist',
      code: 'abc',
      rawUrl: 'neko://anilist-auth?code=abc',
    });
    expect(parseDeepLink('https://example.com/nope').type).toBe('unknown');
  });

  test('computeLibraryStats counts follow statuses and sets', () => {
    const base = {
      source: 1,
      artist: null,
      author: null,
      description: null,
      genre: null,
      status: 1,
      thumbnailUrl: null,
      favorite: true,
      lastUpdate: null,
      nextUpdate: null,
      dateAdded: null,
      initialized: true,
      viewerFlags: -1,
      chapterFlags: 0,
      langFlag: null,
      userCover: null,
      userTitle: null,
      dynamicCover: null,
    };

    const stats = computeLibraryStats(
      [
        { ...base, id: 1, url: '/title/1', title: 'A', followStatus: 1 },
        { ...base, id: 2, url: '/title/2', title: 'B', followStatus: 2 },
        { ...base, id: 3, url: '/title/3', title: 'C', followStatus: 6 },
        { ...base, id: 4, url: '/title/4', title: 'D', followStatus: 4 },
      ],
      {
        trackedMangaIds: new Set([1, 2]),
        mergedMangaIds: new Set([3]),
      },
    );

    expect(stats).toEqual({
      totalManga: 4,
      completedCount: 1,
      readingCount: 2,
      planToReadCount: 1,
      trackedCount: 2,
      mergedCount: 1,
    });
  });

  test('filterSettingsSections matches titles and keywords', () => {
    expect(filterSettingsSections('')).toHaveLength(SETTINGS_SECTIONS.length);
    expect(filterSettingsSections('tachibk').map(s => s.id)).toEqual([
      'data_storage',
    ]);
    expect(filterSettingsSections('biometric').map(s => s.id)).toEqual([
      'security',
    ]);
  });
});
