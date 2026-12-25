import { err, ok } from 'neverthrow';

import {
  createMemoryCategoryRepository,
  createMemoryMangaRepository,
} from '../src/core/di';
import { createAppError } from '../src/core/result';
import type { MangaDexClient } from '../src/data/network/mangadex/mangaDexClient';
import { createBrowseStore } from '../src/screens/browse/browseStore';
import { createCategoryStore } from '../src/screens/category/categoryStore';
import {
  createLibraryStore,
  filterAndSortLibrary,
} from '../src/screens/library/libraryStore';
import { createMangaDetailStore } from '../src/screens/manga/mangaStore';

const sampleMangaDto = {
  id: 'm-1',
  type: 'manga',
  attributes: {
    title: { en: 'Sample' },
    description: { en: 'Description' },
    originalLanguage: 'ja',
    status: 'ongoing',
    contentRating: 'safe',
    tags: [],
  },
  relationships: [],
};

function makeFakeClient(
  overrides: Partial<MangaDexClient> = {},
): MangaDexClient {
  const emptyList = ok({
    limit: 20,
    offset: 0,
    total: 0,
    result: 'ok',
    data: [],
  });
  return {
    searchManga: async () =>
      ok({
        limit: 20,
        offset: 0,
        total: 1,
        result: 'ok',
        data: [sampleMangaDto],
      }),
    recentlyAdded: async () => emptyList,
    popularNewReleases: async () =>
      ok({
        limit: 20,
        offset: 0,
        total: 1,
        result: 'ok',
        data: [sampleMangaDto],
      }),
    viewManga: async () => ok({ result: 'ok', data: sampleMangaDto }),
    mangaStatistics: async () => ok({ result: 'ok', statistics: {} }),
    getAggregate: async () => ok({ result: 'ok', volumes: {} }),
    chapterStatistics: async () => ok({ result: 'ok', statistics: {} }),
    viewChapters: async () =>
      ok({
        limit: 500,
        offset: 0,
        total: 1,
        result: 'ok',
        data: [
          {
            id: 'ch-1',
            type: 'chapter',
            attributes: {
              chapter: '1',
              volume: '1',
              title: 'Pilot',
              translatedLanguage: 'en',
              publishAt: '2026-01-01',
              readableAt: '2026-01-01',
              pages: 10,
            },
            relationships: [],
          },
        ],
      }),
    latestChapters: async () =>
      ok({ limit: 100, offset: 0, total: 0, result: 'ok', data: [] }),
    viewArtwork: async () =>
      ok({ limit: 100, offset: 0, total: 0, result: 'ok', data: [] }),
    viewChapter: async () =>
      err(createAppError('http', 'unused', { statusCode: 404 })),
    randomManga: async () => ok({ result: 'ok', data: sampleMangaDto }),
    searchAuthor: async () =>
      ok({ limit: 100, offset: 0, total: 0, result: 'ok', data: [] }),
    authorByUuid: async () =>
      err(createAppError('http', 'unused', { statusCode: 404 })),
    searchGroup: async () =>
      ok({ limit: 100, offset: 0, total: 0, result: 'ok', data: [] }),
    scanlatorGroupByUuid: async () =>
      ok({ limit: 100, offset: 0, total: 0, result: 'ok', data: [] }),
    getSeasonalList: async () => ok({}),
    ...overrides,
  };
}

describe('Phase 2 Zustand controller stores', () => {
  test('browseStore loads popular results and handles errors', async () => {
    const store = createBrowseStore();
    await store.getState().load(makeFakeClient(), 'popular');
    expect(store.getState().results).toHaveLength(1);
    expect(store.getState().error).toBeNull();

    await store.getState().load(
      makeFakeClient({
        searchManga: async () => err(createAppError('network', 'Offline')),
      }),
      'search',
      'test',
    );
    expect(store.getState().error).toBe('Offline');
  });

  test('mangaDetailStore loads manga + chapters and toggles read/favorite', async () => {
    const store = createMangaDetailStore();
    await store.getState().loadManga(makeFakeClient(), 'm-1');

    expect(store.getState().manga?.title).toBe('Sample');
    expect(store.getState().chapters).toHaveLength(1);

    store.getState().toggleFavorite();
    expect(store.getState().isFavorite).toBe(true);

    store.getState().toggleChapterRead('ch-1');
    expect(store.getState().readChapterIds).toEqual(['ch-1']);
    store.getState().toggleChapterRead('ch-1');
    expect(store.getState().readChapterIds).toEqual([]);
  });

  test('categoryStore adds, validates, and deletes categories', async () => {
    const repo = createMemoryCategoryRepository();
    const store = createCategoryStore();

    expect(await store.getState().addCategory(repo, '   ')).toBe(false);
    expect(await store.getState().addCategory(repo, 'Favorites')).toBe(true);
    expect(store.getState().categories).toHaveLength(1);

    const id = store.getState().categories[0].id;
    await store.getState().deleteCategory(repo, id);
    expect(store.getState().categories).toHaveLength(0);
  });

  test('libraryStore loads favorites and filterAndSortLibrary orders items', async () => {
    const mangaRepo = createMemoryMangaRepository();
    const categoryRepo = createMemoryCategoryRepository();
    await mangaRepo.insert({
      source: 1,
      url: '/title/b',
      title: 'Beta',
      favorite: true,
      dateAdded: 200,
    });
    await mangaRepo.insert({
      source: 1,
      url: '/title/a',
      title: 'Alpha',
      favorite: true,
      dateAdded: 100,
    });
    await mangaRepo.insert({
      source: 1,
      url: '/title/c',
      title: 'Hidden',
      favorite: false,
      dateAdded: 300,
    });

    const store = createLibraryStore();
    await store.getState().loadLibrary(mangaRepo, categoryRepo);
    expect(store.getState().items).toHaveLength(2);

    const byTitle = filterAndSortLibrary(store.getState().items, '', 'title');
    expect(byTitle.map(i => i.title)).toEqual(['Alpha', 'Beta']);

    const byRecent = filterAndSortLibrary(store.getState().items, '', 'recent');
    expect(byRecent.map(i => i.title)).toEqual(['Beta', 'Alpha']);

    const searched = filterAndSortLibrary(
      store.getState().items,
      'alp',
      'title',
    );
    expect(searched.map(i => i.title)).toEqual(['Alpha']);
  });
});
