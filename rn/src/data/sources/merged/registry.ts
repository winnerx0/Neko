import {
  MERGE_TYPES,
  MergeType,
  type MergeTypeId,
} from '../../../domain/models/enums';

export interface MergedSourceDescriptor {
  readonly type: MergeTypeId;
  readonly name: string;
  readonly baseUrl: string;
  readonly multiMerge: boolean;
  readonly requiresNativeDescrambler: boolean;
  readonly requiresWebViewWaf: boolean;
}

/**
 * Registry of all 9 shipped merged sources in Neko.
 */
export const MERGED_SOURCES: readonly MergedSourceDescriptor[] = [
  {
    type: MergeType.Komga,
    name: MERGE_TYPES[MergeType.Komga].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.Komga].baseUrl,
    multiMerge: true,
    requiresNativeDescrambler: false,
    requiresWebViewWaf: false,
  },
  {
    type: MergeType.Toonily,
    name: MERGE_TYPES[MergeType.Toonily].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.Toonily].baseUrl,
    multiMerge: false,
    requiresNativeDescrambler: false,
    requiresWebViewWaf: true,
  },
  {
    type: MergeType.WeebCentral,
    name: MERGE_TYPES[MergeType.WeebCentral].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.WeebCentral].baseUrl,
    multiMerge: false,
    requiresNativeDescrambler: false,
    requiresWebViewWaf: false,
  },
  {
    type: MergeType.Suwayomi,
    name: MERGE_TYPES[MergeType.Suwayomi].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.Suwayomi].baseUrl,
    multiMerge: true,
    requiresNativeDescrambler: false,
    requiresWebViewWaf: false,
  },
  {
    type: MergeType.MangaBall,
    name: MERGE_TYPES[MergeType.MangaBall].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.MangaBall].baseUrl,
    multiMerge: false,
    requiresNativeDescrambler: false,
    requiresWebViewWaf: false,
  },
  {
    type: MergeType.ProjectSuki,
    name: MERGE_TYPES[MergeType.ProjectSuki].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.ProjectSuki].baseUrl,
    multiMerge: false,
    requiresNativeDescrambler: false,
    requiresWebViewWaf: false,
  },
  {
    type: MergeType.Comix,
    name: MERGE_TYPES[MergeType.Comix].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.Comix].baseUrl,
    multiMerge: false,
    requiresNativeDescrambler: true,
    requiresWebViewWaf: true,
  },
  {
    type: MergeType.Atsumaru,
    name: MERGE_TYPES[MergeType.Atsumaru].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.Atsumaru].baseUrl,
    multiMerge: false,
    requiresNativeDescrambler: false,
    requiresWebViewWaf: false,
  },
  {
    type: MergeType.Kagane,
    name: MERGE_TYPES[MergeType.Kagane].scanlatorName,
    baseUrl: MERGE_TYPES[MergeType.Kagane].baseUrl,
    multiMerge: true,
    requiresNativeDescrambler: false,
    requiresWebViewWaf: false,
  },
];

export const EXTERNAL_HANDLERS = [
  'Azuki',
  'Comikey',
  'MangaHot',
  'MangaPlus',
  'MangaUp',
  'NamiComi',
] as const;

export type ExternalHandlerName = (typeof EXTERNAL_HANDLERS)[number];
