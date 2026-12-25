import { buildAtHomePageUrls } from '../src/data/network/mangadex/atHomeClient';
import { resolveWebtoonActiveIndex } from '../src/reader/activeItemResolver';
import {
  getDimmingOverlayOpacity,
  getReaderColorMatrix,
  GRAYSCALE_MATRIX,
  INVERTED_GRAYSCALE_MATRIX,
  INVERTED_MATRIX,
} from '../src/reader/colorFilter';
import {
  computePreloadWindow,
  MAX_MEMORY_PRELOAD_PAGES,
} from '../src/reader/preloadPolicy';
import type { ReaderUiItem } from '../src/reader/types';

function makeItems(chapterId: string, count: number): ReaderUiItem[] {
  return Array.from({ length: count }, (_, index) => ({
    type: 'page',
    key: `${chapterId}:${index}`,
    chapterId,
    page: {
      index,
      chapterId,
      imageUrl: `https://cdn.example/${chapterId}/${index}.jpg`,
    },
  }));
}

describe('reader policies and helpers', () => {
  test('buildAtHomePageUrls builds data and data-saver URLs', () => {
    const dto = {
      baseUrl: 'https://server.example/',
      chapter: {
        hash: 'abc123',
        data: ['1.jpg', '2.jpg'],
        dataSaver: ['1-s.jpg', '2-s.jpg'],
      },
    };

    expect(buildAtHomePageUrls(dto, false)).toEqual([
      'https://server.example/data/abc123/1.jpg',
      'https://server.example/data/abc123/2.jpg',
    ]);
    expect(buildAtHomePageUrls(dto, true)).toEqual([
      'https://server.example/data-saver/abc123/1-s.jpg',
      'https://server.example/data-saver/abc123/2-s.jpg',
    ]);
  });

  test('computePreloadWindow respects bounds, RTL, and hard cap', () => {
    const items = makeItems('ch1', 20);
    const ltr = computePreloadWindow(5, items, 4);
    expect(ltr.startIndex).toBe(4);
    expect(ltr.endIndex).toBe(8);

    const rtl = computePreloadWindow(5, items, 4, { isRtl: true });
    expect(rtl.startIndex).toBe(2);
    expect(rtl.endIndex).toBe(6);

    const webtoon = computePreloadWindow(0, items, 99, { isWebtoon: true });
    expect(webtoon.endIndex).toBe(MAX_MEMORY_PRELOAD_PAGES);
  });

  test('resolveWebtoonActiveIndex picks midpoint item and post-chapter transition', () => {
    const pages = makeItems('ch1', 2);
    const items: ReaderUiItem[] = [
      ...pages,
      {
        type: 'transition',
        key: 'ch1:end',
        fromChapterId: 'ch1',
        toChapterId: null,
        label: 'End',
      },
    ];

    const mid = resolveWebtoonActiveIndex(
      [
        { index: 0, offset: -400, size: 600 },
        { index: 1, offset: 200, size: 600 },
      ],
      items,
      'ch1',
      0,
      1000,
      0,
      400,
    );
    expect(mid).toBe(1);

    const atEnd = resolveWebtoonActiveIndex(
      [
        { index: 0, offset: -500, size: 600 },
        { index: 1, offset: 100, size: 600 },
        { index: 2, offset: 700, size: 200 },
      ],
      items,
      'ch1',
      0,
      1000,
      0,
      500,
    );
    expect(atEnd).toBe(2);
  });

  test('colorFilter returns exact cached matrices and dimming bounds', () => {
    expect(getReaderColorMatrix(false, false)).toBeNull();
    expect(getReaderColorMatrix(true, false)).toBe(GRAYSCALE_MATRIX);
    expect(getReaderColorMatrix(false, true)).toBe(INVERTED_MATRIX);
    expect(getReaderColorMatrix(true, true)).toBe(INVERTED_GRAYSCALE_MATRIX);

    expect(getDimmingOverlayOpacity(0.2)).toBe(0);
    expect(getDimmingOverlayOpacity(-0.3)).toBeCloseTo(0.3);
    expect(getDimmingOverlayOpacity(-2)).toBe(0.75);
  });
});
