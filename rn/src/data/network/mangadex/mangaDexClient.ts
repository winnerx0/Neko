import type { Result } from 'neverthrow';

import type { AppError } from '../../../core/result';
import {
  createHttpClient,
  type HttpClient,
  type QueryParamValue,
} from '../httpClient';
import { createTokenBucketRateLimiter } from '../rateLimiter';
import { MdConstants } from './constants';
import type {
  AggregateDto,
  AuthorDto,
  AuthorListDto,
  ChapterDto,
  ChapterListDto,
  GroupListDto,
  MangaDto,
  MangaListDto,
  RelationshipListDto,
  SeasonalListDto,
  StatisticResponseDto,
} from './dto';

export interface SearchMangaParams {
  readonly title?: string;
  readonly limit?: number;
  readonly offset?: number;
  readonly contentRating?: readonly string[];
  readonly translatedLanguages?: readonly string[];
  readonly originalLanguages?: readonly string[];
  readonly demographic?: readonly string[];
  readonly status?: readonly string[];
  readonly includedTags?: readonly string[];
  readonly excludedTags?: readonly string[];
  readonly includedTagsMode?: 'AND' | 'OR';
  readonly excludedTagsMode?: 'AND' | 'OR';
  readonly authorOrArtist?: string;
  readonly group?: string;
  readonly ids?: readonly string[];
  readonly sortBy?: string;
  readonly sortOrder?: 'asc' | 'desc';
}

export interface LatestChaptersParams {
  readonly limit?: number;
  readonly offset?: number;
  readonly translatedLanguages: readonly string[];
  readonly contentRating: readonly string[];
  readonly excludedGroups?: readonly string[];
  readonly excludedUploaders?: readonly string[];
}

export interface MangaDexClient {
  searchManga(
    params: SearchMangaParams,
    signal?: AbortSignal,
  ): Promise<Result<MangaListDto, AppError>>;
  recentlyAdded(
    params?: Omit<SearchMangaParams, 'sortBy' | 'sortOrder'>,
    signal?: AbortSignal,
  ): Promise<Result<MangaListDto, AppError>>;
  popularNewReleases(
    params?: Omit<SearchMangaParams, 'sortBy' | 'sortOrder'>,
    signal?: AbortSignal,
  ): Promise<Result<MangaListDto, AppError>>;
  viewManga(
    id: string,
    signal?: AbortSignal,
  ): Promise<Result<MangaDto, AppError>>;
  mangaStatistics(
    mangaId: string,
    signal?: AbortSignal,
  ): Promise<Result<StatisticResponseDto, AppError>>;
  getAggregate(
    mangaId: string,
    signal?: AbortSignal,
  ): Promise<Result<AggregateDto, AppError>>;
  chapterStatistics(
    chapterId: string,
    signal?: AbortSignal,
  ): Promise<Result<StatisticResponseDto, AppError>>;
  viewChapters(
    mangaId: string,
    translatedLanguages: readonly string[],
    options?: {
      readonly includeUnavailable?: boolean;
      readonly offset?: number;
      readonly signal?: AbortSignal;
    },
  ): Promise<Result<ChapterListDto, AppError>>;
  latestChapters(
    params: LatestChaptersParams,
    signal?: AbortSignal,
  ): Promise<Result<ChapterListDto, AppError>>;
  viewArtwork(
    mangaId: string,
    limit?: number,
    offset?: number,
    signal?: AbortSignal,
  ): Promise<Result<RelationshipListDto, AppError>>;
  viewChapter(
    chapterId: string,
    signal?: AbortSignal,
  ): Promise<Result<ChapterDto, AppError>>;
  randomManga(
    contentRating: readonly string[],
    signal?: AbortSignal,
  ): Promise<Result<MangaDto, AppError>>;
  searchAuthor(
    query: string,
    limit?: number,
    signal?: AbortSignal,
  ): Promise<Result<AuthorListDto, AppError>>;
  authorByUuid(
    authorUuid: string,
    signal?: AbortSignal,
  ): Promise<Result<AuthorDto, AppError>>;
  searchGroup(
    query: string,
    limit?: number,
    signal?: AbortSignal,
  ): Promise<Result<GroupListDto, AppError>>;
  scanlatorGroupByUuid(
    groupUuid: string,
    signal?: AbortSignal,
  ): Promise<Result<GroupListDto, AppError>>;
  getSeasonalList(
    signal?: AbortSignal,
  ): Promise<Result<SeasonalListDto, AppError>>;
}

function toMangaQuery(
  params: SearchMangaParams,
): Record<string, QueryParamValue> {
  const query: Record<string, QueryParamValue> = {
    'includes[]': [MdConstants.types.coverArt],
    [MdConstants.searchParams.limit]: params.limit ?? MdConstants.limits.manga,
    [MdConstants.searchParams.offset]: params.offset ?? 0,
    [MdConstants.searchParams.title]: params.title,
    [MdConstants.searchParams.contentRating]: params.contentRating,
    [MdConstants.searchParams.availableTranslatedLanguage]:
      params.translatedLanguages,
    [MdConstants.searchParams.originalLanguage]: params.originalLanguages,
    [MdConstants.searchParams.publicationDemographic]: params.demographic,
    [MdConstants.searchParams.status]: params.status,
    [MdConstants.searchParams.includedTags]: params.includedTags,
    [MdConstants.searchParams.excludedTags]: params.excludedTags,
    [MdConstants.searchParams.includedTagsMode]: params.includedTagsMode,
    [MdConstants.searchParams.excludedTagsMode]: params.excludedTagsMode,
    [MdConstants.searchParams.authorOrArtist]: params.authorOrArtist,
    [MdConstants.searchParams.group]: params.group,
    [MdConstants.searchParams.mangaIds]: params.ids,
  };

  if (params.sortBy) {
    query[MdConstants.searchParams.sortParam(params.sortBy)] =
      params.sortOrder ?? MdConstants.sort.descending;
  }

  return query;
}

export function createMangaDexClient(
  httpClient: HttpClient = createHttpClient({
    baseUrl: MdConstants.api.baseUrl,
    rateLimiter: createTokenBucketRateLimiter({
      capacity: 5,
      refillPeriodMs: 1000,
    }),
  }),
): MangaDexClient {
  const noCacheHeaders = { 'Cache-Control': 'no-cache' };

  return {
    searchManga: (params, signal) =>
      httpClient.getJson<MangaListDto>(MdConstants.api.manga, {
        query: toMangaQuery(params),
        signal,
      }),

    recentlyAdded: (params = {}, signal) =>
      httpClient.getJson<MangaListDto>(MdConstants.api.manga, {
        query: toMangaQuery({
          ...params,
          sortBy: MdConstants.sort.createdAt,
          sortOrder: MdConstants.sort.descending,
        }),
        signal,
      }),

    popularNewReleases: (params = {}, signal) =>
      httpClient.getJson<MangaListDto>(MdConstants.api.manga, {
        query: {
          ...toMangaQuery({
            ...params,
            sortBy: MdConstants.sort.followCount,
            sortOrder: MdConstants.sort.descending,
          }),
          hasAvailableChapters: true,
        },
        signal,
      }),

    viewManga: (id, signal) =>
      httpClient.getJson<MangaDto>(`${MdConstants.api.manga}/${id}`, {
        query: {
          'includes[]': [
            MdConstants.types.coverArt,
            MdConstants.types.author,
            MdConstants.types.artist,
          ],
        },
        signal,
      }),

    mangaStatistics: (mangaId, signal) =>
      httpClient.getJson<StatisticResponseDto>(
        `${MdConstants.api.statistics}${MdConstants.api.manga}/${mangaId}`,
        { signal },
      ),

    getAggregate: (mangaId, signal) =>
      httpClient.getJson<AggregateDto>(
        `${MdConstants.api.manga}/${mangaId}/aggregate`,
        { signal },
      ),

    chapterStatistics: (chapterId, signal) =>
      httpClient.getJson<StatisticResponseDto>(
        `${MdConstants.api.statistics}${MdConstants.api.chapter}/${chapterId}`,
        { signal },
      ),

    viewChapters: (mangaId, translatedLanguages, options = {}) =>
      httpClient.getJson<ChapterListDto>(
        `${MdConstants.api.manga}/${mangaId}/feed`,
        {
          headers: noCacheHeaders,
          query: {
            limit: MdConstants.limits.chaptersPerPage,
            offset: options.offset ?? 0,
            'translatedLanguage[]': translatedLanguages,
            includeUnavailable: options.includeUnavailable ? '1' : '0',
            'contentRating[]': [
              MdConstants.contentRating.safe,
              MdConstants.contentRating.suggestive,
              MdConstants.contentRating.erotica,
              MdConstants.contentRating.pornographic,
            ],
            'includes[]': [
              MdConstants.types.scanlator,
              MdConstants.types.uploader,
            ],
            'order[volume]': MdConstants.sort.descending,
            'order[chapter]': MdConstants.sort.descending,
          },
          signal: options.signal,
        },
      ),

    latestChapters: (params, signal) =>
      httpClient.getJson<ChapterListDto>(MdConstants.api.chapter, {
        headers: noCacheHeaders,
        query: {
          limit: params.limit ?? MdConstants.limits.latest,
          offset: params.offset ?? 0,
          'order[readableAt]': MdConstants.sort.descending,
          includeFutureUpdates: 0,
          'translatedLanguage[]': params.translatedLanguages,
          'contentRating[]': params.contentRating,
          'excludedGroups[]': params.excludedGroups,
          'excludedUploaders[]': params.excludedUploaders,
        },
        signal,
      }),

    viewArtwork: (
      mangaId,
      limit = MdConstants.limits.artwork,
      offset = 0,
      signal,
    ) =>
      httpClient.getJson<RelationshipListDto>(MdConstants.api.cover, {
        headers: noCacheHeaders,
        query: {
          'manga[]': mangaId,
          limit,
          offset,
          'order[volume]': MdConstants.sort.descending,
        },
        signal,
      }),

    viewChapter: (chapterId, signal) =>
      httpClient.getJson<ChapterDto>(
        `${MdConstants.api.chapter}/${chapterId}`,
        {
          headers: noCacheHeaders,
          signal,
        },
      ),

    randomManga: (contentRating, signal) =>
      httpClient.getJson<MangaDto>(`${MdConstants.api.manga}/random`, {
        headers: noCacheHeaders,
        query: { 'contentRating[]': contentRating },
        signal,
      }),

    searchAuthor: (query, limit = MdConstants.limits.author, signal) =>
      httpClient.getJson<AuthorListDto>(MdConstants.api.author, {
        query: { name: query, limit },
        signal,
      }),

    authorByUuid: (authorUuid, signal) =>
      httpClient.getJson<AuthorDto>(`${MdConstants.api.author}/${authorUuid}`, {
        headers: noCacheHeaders,
        signal,
      }),

    searchGroup: (query, limit = MdConstants.limits.group, signal) =>
      httpClient.getJson<GroupListDto>(MdConstants.api.group, {
        query: { name: query, limit },
        signal,
      }),

    scanlatorGroupByUuid: (groupUuid, signal) =>
      httpClient.getJson<GroupListDto>(MdConstants.api.group, {
        headers: noCacheHeaders,
        query: { 'ids[]': groupUuid },
        signal,
      }),

    getSeasonalList: signal =>
      httpClient.getJson<SeasonalListDto>(MdConstants.seasonalApi, { signal }),
  };
}
