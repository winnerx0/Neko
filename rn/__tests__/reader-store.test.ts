import { err, ok } from 'neverthrow';

import { createAppError } from '../src/core/result';
import type { AtHomeClient } from '../src/data/network/mangadex/atHomeClient';
import { createReaderStore } from '../src/reader/readerStore';

function makeAtHomeClient(
  pages: string[] = ['1.jpg', '2.jpg', '3.jpg'],
): AtHomeClient {
  return {
    getAtHomeServer: async () =>
      ok({
        baseUrl: 'https://at-home.example',
        chapter: {
          hash: 'hash1',
          data: pages,
          dataSaver: pages.map(p => `s-${p}`),
        },
      }),
  };
}

describe('readerStore controller', () => {
  test('loads chapter pages, appends transition, and navigates via taps', async () => {
    const store = createReaderStore({
      mode: 'ltr',
      navigationMap: 'right_and_left',
    });
    await store.getState().loadChapter(makeAtHomeClient(), 'ch-1', 'Chapter 1');

    expect(store.getState().items).toHaveLength(4); // 3 pages + transition
    expect(store.getState().currentIndex).toBe(0);
    expect(store.getState().preloadUrls.length).toBeGreaterThan(0);

    expect(store.getState().handleTap(0.9, 0.5)).toBe('NEXT');
    expect(store.getState().currentIndex).toBe(1);

    expect(store.getState().handleTap(0.1, 0.5)).toBe('PREV');
    expect(store.getState().currentIndex).toBe(0);

    expect(store.getState().handleTap(0.5, 0.5)).toBe('MENU');
    expect(store.getState().showOverlay).toBe(true);
  });

  test('respects RTL tap direction and records load errors', async () => {
    const store = createReaderStore({
      mode: 'rtl',
      navigationMap: 'right_and_left',
    });
    await store.getState().loadChapter(makeAtHomeClient(), 'ch-2');

    expect(store.getState().handleTap(0.1, 0.5)).toBe('NEXT');
    expect(store.getState().currentIndex).toBe(1);

    await store.getState().loadChapter(
      {
        getAtHomeServer: async () => err(createAppError('network', 'Timeout')),
      },
      'ch-err',
    );
    expect(store.getState().error).toBe('Timeout');
    expect(store.getState().items).toHaveLength(0);
  });
});
