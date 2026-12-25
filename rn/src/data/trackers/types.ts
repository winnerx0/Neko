/**
 * Tracker IDs matching eu.kanade.tachiyomi.data.track.TrackManager.
 */
export const TrackerId = {
  MDLIST: 0,
  MYANIMELIST: 1,
  ANILIST: 2,
  KITSU: 3,
  MANGA_UPDATES: 7,
  MANGABAKA: 11,
} as const;

export type TrackerIdValue = (typeof TrackerId)[keyof typeof TrackerId];

export interface TrackStatuses {
  readonly completed: number;
  readonly reading: number;
  readonly rereading: number | null;
}

/**
 * Exact port of TrackStatuses.combinedStatus from Kotlin.
 */
export function combinedTrackStatus(
  contract: TrackStatuses,
  statuses: readonly number[],
  own: number,
): number {
  if (contract.rereading !== null && own === contract.rereading) {
    return own;
  }
  if (statuses.includes(contract.completed)) {
    return contract.completed;
  }
  if (contract.rereading !== null && statuses.includes(contract.rereading)) {
    return contract.rereading;
  }
  if (statuses.includes(contract.reading)) {
    return contract.reading;
  }
  return own;
}

export interface TrackerDescriptor {
  readonly id: TrackerIdValue;
  readonly name: string;
  readonly oauthRedirectHost: string | null;
  readonly statuses: TrackStatuses;
}

export const TRACKER_REGISTRY: readonly TrackerDescriptor[] = [
  {
    id: TrackerId.MDLIST,
    name: 'MDList',
    oauthRedirectHost: 'mangadex-auth',
    statuses: { completed: 2, reading: 1, rereading: 6 },
  },
  {
    id: TrackerId.MYANIMELIST,
    name: 'MyAnimeList',
    oauthRedirectHost: 'myanimelist-auth',
    statuses: { completed: 2, reading: 1, rereading: 1 },
  },
  {
    id: TrackerId.ANILIST,
    name: 'AniList',
    oauthRedirectHost: 'anilist-auth',
    statuses: { completed: 2, reading: 1, rereading: 5 },
  },
  {
    id: TrackerId.KITSU,
    name: 'Kitsu',
    oauthRedirectHost: null,
    statuses: { completed: 2, reading: 1, rereading: null },
  },
  {
    id: TrackerId.MANGA_UPDATES,
    name: 'MangaUpdates',
    oauthRedirectHost: null,
    statuses: { completed: 2, reading: 1, rereading: null },
  },
  {
    id: TrackerId.MANGABAKA,
    name: 'MangaBaka',
    oauthRedirectHost: 'mangabaka-auth',
    statuses: { completed: 2, reading: 1, rereading: 5 },
  },
];

export function isValidTrackerId(id: number): id is TrackerIdValue {
  return TRACKER_REGISTRY.some(t => t.id === id);
}

export function getTrackerById(id: number): TrackerDescriptor | undefined {
  return TRACKER_REGISTRY.find(t => t.id === id);
}
