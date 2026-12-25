import type { MangaRecord } from '../../data/database/repositories/mangaRepository';

export interface LibraryStatsSummary {
  readonly totalManga: number;
  readonly completedCount: number;
  readonly readingCount: number;
  readonly planToReadCount: number;
  readonly trackedCount: number;
  readonly mergedCount: number;
}

export function computeLibraryStats(
  items: readonly MangaRecord[],
  extras: {
    readonly trackedMangaIds?: ReadonlySet<number>;
    readonly mergedMangaIds?: ReadonlySet<number>;
  } = {},
): LibraryStatsSummary {
  let completedCount = 0;
  let readingCount = 0;
  let planToReadCount = 0;

  for (const item of items) {
    if (item.followStatus === 2) {
      completedCount += 1;
    } else if (item.followStatus === 1 || item.followStatus === 6) {
      readingCount += 1;
    } else if (item.followStatus === 4) {
      planToReadCount += 1;
    }
  }

  return {
    totalManga: items.length,
    completedCount,
    readingCount,
    planToReadCount,
    trackedCount: extras.trackedMangaIds?.size ?? 0,
    mergedCount: extras.mergedMangaIds?.size ?? 0,
  };
}
