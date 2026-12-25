import {
  combineBackupMangaRows,
  UNSET_SOURCE,
  type BackupMangaModel,
} from '../src/data/backup/backupMerge';
import { createDownloadStore } from '../src/data/downloads/downloadStore';
import { planLibraryDuplicateRepairs } from '../src/data/jobs/syncContracts';
import { MergeType } from '../src/domain/models/enums';

function makeBackupRow(
  overrides: Partial<BackupMangaModel> = {},
): BackupMangaModel {
  return {
    source: 1,
    url: '/title/abc',
    title: 'Sample',
    dateAdded: 200,
    customTitle: null,
    scanlatorFilter: null,
    alternativeArtwork: null,
    viewer: 0,
    viewerFlags: null,
    chapterFlags: 0,
    favorite: false,
    categories: [],
    chapters: [],
    history: [],
    tracking: [],
    mergeMangaList: [],
    ...overrides,
  };
}

describe('backup merge, download queue, and repair planner', () => {
  test('combineBackupMangaRows merges chapters, history, tracking, and multi-merges', () => {
    const merged = combineBackupMangaRows([
      makeBackupRow({
        source: UNSET_SOURCE,
        dateAdded: 0,
        customTitle: 'Custom',
        favorite: true,
        categories: [1, 2],
        chapters: [
          {
            url: '/chapter/1',
            name: 'Ch 1',
            read: true,
            bookmark: false,
            lastPageRead: 5,
            pagesLeft: 10,
            dateFetch: 50,
          },
        ],
        history: [{ url: '/chapter/1', lastRead: 100, readDuration: 20 }],
        tracking: [
          {
            syncId: 0,
            status: 1,
            lastChapterRead: 5,
            score: 8,
            startedReadingDate: 10,
            finishedReadingDate: 0,
          },
        ],
        mergeMangaList: [
          {
            url: '/k/1',
            title: 'K1',
            coverUrl: '',
            mergeType: MergeType.Komga,
          },
          {
            url: '/c/1',
            title: 'C1',
            coverUrl: '',
            mergeType: MergeType.Comix,
          },
        ],
      }),
      makeBackupRow({
        source: 1,
        dateAdded: 200,
        categories: [2, 3],
        chapters: [
          {
            url: '/chapter/1',
            name: 'Ch 1',
            read: false,
            bookmark: true,
            lastPageRead: 12,
            pagesLeft: 3,
            dateFetch: 150,
          },
        ],
        history: [{ url: '/chapter/1', lastRead: 300, readDuration: 5 }],
        tracking: [
          {
            syncId: 0,
            status: 2,
            lastChapterRead: 10,
            score: 0,
            startedReadingDate: 0,
            finishedReadingDate: 99,
          },
        ],
        mergeMangaList: [
          {
            url: '/k/2',
            title: 'K2',
            coverUrl: '',
            mergeType: MergeType.Komga,
          },
          {
            url: '/c/2',
            title: 'C2',
            coverUrl: '',
            mergeType: MergeType.Comix,
          },
        ],
      }),
    ]);

    expect(merged.source).toBe(1);
    expect(merged.dateAdded).toBe(50);
    expect(merged.customTitle).toBe('Custom');
    expect(merged.favorite).toBe(true);
    expect(merged.categories).toEqual([1, 2, 3]);
    expect(merged.chapters[0]).toMatchObject({
      read: true,
      bookmark: true,
      lastPageRead: 12,
      pagesLeft: 0,
    });
    expect(merged.history[0]).toMatchObject({
      lastRead: 300,
      readDuration: 20,
    });
    expect(merged.tracking[0]).toMatchObject({
      status: 2,
      lastChapterRead: 10,
      score: 8,
      startedReadingDate: 10,
      finishedReadingDate: 99,
    });
    expect(merged.mergeMangaList).toHaveLength(3);
  });

  test('downloadStore manages queue lifecycle cleanly', () => {
    const store = createDownloadStore();
    store.getState().enqueue({
      chapterId: 'ch-1',
      mangaId: 'm-1',
      mangaTitle: 'Title',
      chapterTitle: 'Ch 1',
      totalPages: 10,
    });
    store.getState().enqueue({
      chapterId: 'ch-1',
      mangaId: 'm-1',
      mangaTitle: 'Title',
      chapterTitle: 'Ch 1',
      totalPages: 10,
    });
    expect(store.getState().queue).toHaveLength(1);

    store.getState().updateProgress('ch-1', 4);
    expect(store.getState().queue[0].status).toBe('downloading');

    store.getState().pauseAll();
    expect(store.getState().queue[0].status).toBe('paused');

    store.getState().resumeAll();
    expect(store.getState().queue[0].status).toBe('queued');

    store.getState().markCompleted('ch-1');
    expect(store.getState().queue[0].downloadedPages).toBe(10);

    store.getState().clearCompleted();
    expect(store.getState().queue).toHaveLength(0);
  });

  test('planLibraryDuplicateRepairs normalizes /manga/ and picks favorite keeper', () => {
    const plans = planLibraryDuplicateRepairs([
      { id: 1, url: '/manga/abc', source: -1, favorite: true },
      { id: 2, url: '/title/abc', source: 1, favorite: true },
      { id: 3, url: '/title/abc', source: 1, favorite: false },
      { id: 4, url: '/title/unique', source: 1, favorite: true },
    ]);

    expect(plans).toEqual([
      { normalizedUrl: '/title/abc', keepId: 2, mergeIds: [1, 3] },
    ]);
  });
});
