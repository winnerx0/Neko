export const FollowStatus = {
  UNFOLLOWED: 0,
  READING: 1,
  COMPLETED: 2,
  ON_HOLD: 3,
  PLAN_TO_READ: 4,
  DROPPED: 5,
  RE_READING: 6,
} as const;

export type FollowStatusValue =
  (typeof FollowStatus)[keyof typeof FollowStatus];

const FOLLOW_STATUS_DEX_MAP: Record<string, FollowStatusValue> = {
  unfollowed: FollowStatus.UNFOLLOWED,
  reading: FollowStatus.READING,
  completed: FollowStatus.COMPLETED,
  on_hold: FollowStatus.ON_HOLD,
  plan_to_read: FollowStatus.PLAN_TO_READ,
  dropped: FollowStatus.DROPPED,
  re_reading: FollowStatus.RE_READING,
};

export function followStatusFromInt(value: number): FollowStatusValue {
  const values = Object.values(FollowStatus) as FollowStatusValue[];
  return values.includes(value as FollowStatusValue)
    ? (value as FollowStatusValue)
    : FollowStatus.UNFOLLOWED;
}

export function followStatusFromDex(
  value: string | null | undefined,
): FollowStatusValue {
  if (!value) {
    return FollowStatus.UNFOLLOWED;
  }
  return FOLLOW_STATUS_DEX_MAP[value.toLowerCase()] ?? FollowStatus.UNFOLLOWED;
}

export function followStatusToDex(value: FollowStatusValue): string {
  switch (value) {
    case FollowStatus.READING:
      return 'reading';
    case FollowStatus.COMPLETED:
      return 'completed';
    case FollowStatus.ON_HOLD:
      return 'on_hold';
    case FollowStatus.PLAN_TO_READ:
      return 'plan_to_read';
    case FollowStatus.DROPPED:
      return 'dropped';
    case FollowStatus.RE_READING:
      return 're_reading';
    default:
      return 'unfollowed';
  }
}

/**
 * Shipped MergeType IDs from eu.kanade.tachiyomi.data.database.models.MergeType.
 * ID 0 was MangaLife and ID 4 was Comick (retired).
 */
export const MergeType = {
  Invalid: -1,
  Komga: 1,
  Toonily: 2,
  WeebCentral: 3,
  Suwayomi: 5,
  MangaBall: 7,
  ProjectSuki: 9,
  Comix: 10,
  Atsumaru: 11,
  Kagane: 12,
} as const;

export type MergeTypeId = (typeof MergeType)[keyof typeof MergeType];

export interface MergeTypeInfo {
  readonly id: MergeTypeId;
  readonly scanlatorName: string;
  readonly baseUrl: string;
  readonly multiMerge: boolean;
}

export const MERGE_TYPES: Record<MergeTypeId, MergeTypeInfo> = {
  [MergeType.Invalid]: {
    id: MergeType.Invalid,
    scanlatorName: 'Invalid Merge source',
    baseUrl: '',
    multiMerge: false,
  },
  [MergeType.Komga]: {
    id: MergeType.Komga,
    scanlatorName: 'Komga',
    baseUrl: '',
    multiMerge: true,
  },
  [MergeType.Toonily]: {
    id: MergeType.Toonily,
    scanlatorName: 'Toonily',
    baseUrl: 'https://toonily.com',
    multiMerge: false,
  },
  [MergeType.WeebCentral]: {
    id: MergeType.WeebCentral,
    scanlatorName: 'Weeb Central',
    baseUrl: 'https://weebcentral.com',
    multiMerge: false,
  },
  [MergeType.Suwayomi]: {
    id: MergeType.Suwayomi,
    scanlatorName: 'Suwayomi',
    baseUrl: '',
    multiMerge: true,
  },
  [MergeType.MangaBall]: {
    id: MergeType.MangaBall,
    scanlatorName: 'MangaBall',
    baseUrl: 'https://mangaball.net',
    multiMerge: false,
  },
  [MergeType.ProjectSuki]: {
    id: MergeType.ProjectSuki,
    scanlatorName: 'ProjectSuki',
    baseUrl: 'https://projectsuki.com',
    multiMerge: false,
  },
  [MergeType.Comix]: {
    id: MergeType.Comix,
    scanlatorName: 'Comix',
    baseUrl: 'https://comix.to',
    multiMerge: false,
  },
  [MergeType.Atsumaru]: {
    id: MergeType.Atsumaru,
    scanlatorName: 'Atsumaru',
    baseUrl: 'https://atsu.moe',
    multiMerge: false,
  },
  [MergeType.Kagane]: {
    id: MergeType.Kagane,
    scanlatorName: 'Kagane',
    baseUrl: 'https://kagane.org',
    multiMerge: true,
  },
};

export function mergeTypeFromId(id: number): MergeTypeId {
  return id in MERGE_TYPES ? (id as MergeTypeId) : MergeType.Invalid;
}

export function mergeKey(id: MergeTypeId, url: string): string {
  const info = MERGE_TYPES[id];
  return info.multiMerge ? `${id}:${url}` : `${id}:`;
}
