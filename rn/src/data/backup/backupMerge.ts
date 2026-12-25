import { mergeKey, mergeTypeFromId } from '../../domain/models/enums';
import {
  combinedTrackStatus,
  getTrackerById,
  type TrackStatuses,
} from '../trackers/types';

export const UNSET_SOURCE = -1;

export interface BackupChapterModel {
  readonly url: string;
  readonly name: string;
  readonly read: boolean;
  readonly bookmark: boolean;
  readonly lastPageRead: number;
  readonly pagesLeft: number;
  readonly dateFetch: number;
}

export interface BackupHistoryModel {
  readonly url: string;
  readonly lastRead: number;
  readonly readDuration: number;
}

export interface BackupTrackingModel {
  readonly syncId: number;
  readonly status: number;
  readonly lastChapterRead: number;
  readonly score: number;
  readonly startedReadingDate: number;
  readonly finishedReadingDate: number;
}

export interface BackupMergeMangaModel {
  readonly url: string;
  readonly title: string;
  readonly coverUrl: string;
  readonly mergeType: number;
}

export interface BackupMangaModel {
  readonly source: number;
  readonly url: string;
  readonly title: string;
  readonly dateAdded: number;
  readonly customTitle: string | null;
  readonly scanlatorFilter: string | null;
  readonly alternativeArtwork: string | null;
  readonly viewer: number;
  readonly viewerFlags: number | null;
  readonly chapterFlags: number;
  readonly favorite: boolean;
  readonly categories: readonly number[];
  readonly chapters: readonly BackupChapterModel[];
  readonly history: readonly BackupHistoryModel[];
  readonly tracking: readonly BackupTrackingModel[];
  readonly mergeMangaList: readonly BackupMergeMangaModel[];
}

function firstNonBlank(
  rows: readonly BackupMangaModel[],
  selector: (row: BackupMangaModel) => string | null,
): string | null {
  for (const row of rows) {
    const val = selector(row);
    if (val && val.trim().length > 0) {
      return val;
    }
  }
  return null;
}

function combineDateAdded(rows: readonly BackupMangaModel[]): number {
  const dates = rows.map(r => r.dateAdded);
  const candidates = dates.includes(0)
    ? [...dates, ...rows.flatMap(r => r.chapters.map(c => c.dateFetch))]
    : dates;
  const positive = candidates.filter(d => d > 0);
  return positive.length > 0 ? Math.min(...positive) : 0;
}

function groupBy<T, K>(
  items: readonly T[],
  keySelector: (item: T) => K,
): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const key = keySelector(item);
    const list = map.get(key);
    if (list) {
      list.push(item);
    } else {
      map.set(key, [item]);
    }
  }
  return map;
}

/**
 * Exact port of BackupManga.kt combineRows() preserving merge semantics
 * across duplicate rows from older Tachiyomi/Neko backups.
 */
export function combineBackupMangaRows(
  rows: readonly BackupMangaModel[],
  getTrackStatuses: (syncId: number) => TrackStatuses | undefined = id =>
    getTrackerById(id)?.statuses,
): BackupMangaModel {
  if (rows.length === 0) {
    throw new Error('Cannot combine empty backup manga row list');
  }
  if (rows.length === 1) {
    return rows[0];
  }

  const base = rows.find(r => r.source !== UNSET_SOURCE) ?? rows[0];

  const categories = [...new Set(rows.flatMap(r => r.categories))];

  const chapters = [
    ...groupBy(
      rows.flatMap(r => r.chapters),
      c => c.url,
    ).values(),
  ].map(group => {
    const isRead = group.some(c => c.read);
    const furthest = group.reduce((best, curr) =>
      curr.lastPageRead > best.lastPageRead ? curr : best,
    );
    return {
      ...group[0],
      read: isRead,
      bookmark: group.some(c => c.bookmark),
      lastPageRead: furthest.lastPageRead,
      pagesLeft: isRead ? 0 : furthest.pagesLeft,
    };
  });

  const history = [
    ...groupBy(
      rows.flatMap(r => r.history),
      h => h.url,
    ).values(),
  ].map(group => ({
    ...group[0],
    lastRead: Math.max(...group.map(h => h.lastRead)),
    readDuration: Math.max(...group.map(h => h.readDuration)),
  }));

  const tracking = [
    ...groupBy(
      rows.flatMap(r => r.tracking),
      t => t.syncId,
    ).values(),
  ].map(group => {
    const service = group[0].syncId;
    const details = base.tracking.find(t => t.syncId === service) ?? group[0];
    const contract = getTrackStatuses(service);
    const status = contract
      ? combinedTrackStatus(
          contract,
          group.map(t => t.status),
          details.status,
        )
      : details.status;

    return {
      ...details,
      status,
      lastChapterRead: Math.max(...group.map(t => t.lastChapterRead)),
      score:
        details.score > 0
          ? details.score
          : group.find(t => t.score > 0)?.score ?? 0,
      startedReadingDate:
        details.startedReadingDate > 0
          ? details.startedReadingDate
          : group.find(t => t.startedReadingDate > 0)?.startedReadingDate ?? 0,
      finishedReadingDate:
        details.finishedReadingDate > 0
          ? details.finishedReadingDate
          : group.find(t => t.finishedReadingDate > 0)?.finishedReadingDate ??
            0,
    };
  });

  const seenMerges = new Set<string>();
  const mergeMangaList: BackupMergeMangaModel[] = [];
  for (const merge of rows.flatMap(r => r.mergeMangaList)) {
    const key = mergeKey(mergeTypeFromId(merge.mergeType), merge.url);
    if (!seenMerges.has(key)) {
      seenMerges.add(key);
      mergeMangaList.push(merge);
    }
  }

  const resolvedViewerFlags =
    rows.map(r => r.viewerFlags ?? r.viewer).find(v => v !== 0) ??
    base.viewerFlags;

  return {
    ...base,
    dateAdded: combineDateAdded(rows),
    customTitle: firstNonBlank(rows, r => r.customTitle),
    scanlatorFilter: firstNonBlank(rows, r => r.scanlatorFilter),
    alternativeArtwork: firstNonBlank(rows, r => r.alternativeArtwork),
    viewerFlags: resolvedViewerFlags,
    chapterFlags: rows.map(r => r.chapterFlags).find(f => f !== 0) ?? 0,
    favorite: rows.some(r => r.favorite),
    categories,
    chapters,
    history,
    tracking,
    mergeMangaList,
  };
}
