export const BackgroundJobNames = {
  download: 'neko.download_job',
  statusSync: 'neko.status_sync_job',
  trackingSync: 'neko.tracking_sync_job',
  delayedTrackingUpdate: 'neko.delayed_tracking_update_job',
  libraryRepair: 'neko.library_repair_job',
  backupCreate: 'neko.backup_creator_job',
  backupRestore: 'neko.backup_restore_job',
} as const;

export type BackgroundJobName =
  (typeof BackgroundJobNames)[keyof typeof BackgroundJobNames];

export interface RepairCandidate {
  readonly id: number;
  readonly url: string;
  readonly source: number;
  readonly favorite: boolean;
}

export interface DuplicateGroup {
  readonly normalizedUrl: string;
  readonly keepId: number;
  readonly mergeIds: readonly number[];
}

export function normalizeMangaUrl(url: string): string {
  return url.replace('/manga/', '/title/');
}

/**
 * Pure planner identifying duplicate manga rows sharing a normalized URL.
 */
export function planLibraryDuplicateRepairs(
  rows: readonly RepairCandidate[],
  unsetSource: number = -1,
): readonly DuplicateGroup[] {
  const byUrl = new Map<string, RepairCandidate[]>();
  for (const row of rows) {
    const key = normalizeMangaUrl(row.url);
    const list = byUrl.get(key);
    if (list) {
      list.push(row);
    } else {
      byUrl.set(key, [row]);
    }
  }

  const groups: DuplicateGroup[] = [];
  for (const [normalizedUrl, list] of byUrl.entries()) {
    if (list.length < 2) {
      continue;
    }
    const keeper =
      list.find(r => r.source !== unsetSource && r.favorite) ??
      list.find(r => r.source !== unsetSource) ??
      list[0];
    groups.push({
      normalizedUrl,
      keepId: keeper.id,
      mergeIds: list.filter(r => r.id !== keeper.id).map(r => r.id),
    });
  }
  return groups;
}
