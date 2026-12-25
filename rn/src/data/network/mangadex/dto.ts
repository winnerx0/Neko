export type LocalizedMap = Record<string, string | null | undefined>;

export interface TagDto {
  readonly id: string;
}

export interface IncludesAttributesDto {
  readonly name?: string | null;
  readonly username?: string | null;
  readonly fileName?: string | null;
  readonly description?: string | null;
  readonly locale?: string | null;
  readonly volume?: string | null;
}

export interface RelationshipDto {
  readonly id: string;
  readonly type: string;
  readonly attributes?: IncludesAttributesDto | null;
}

export interface RelationshipListDto {
  readonly limit: number;
  readonly offset: number;
  readonly total: number;
  readonly result: string;
  readonly data: readonly RelationshipDto[];
}

export interface MangaAttributesDto {
  readonly title: LocalizedMap;
  readonly altTitles?: readonly LocalizedMap[] | null;
  readonly description: LocalizedMap | readonly unknown[];
  readonly links?: Record<string, string> | null;
  readonly originalLanguage: string;
  readonly lastVolume?: string | null;
  readonly lastChapter?: string | null;
  readonly contentRating?: string | null;
  readonly publicationDemographic?: string | null;
  readonly status?: string | null;
  readonly year?: number | null;
  readonly tags: readonly TagDto[];
}

export interface MangaDataDto {
  readonly id: string;
  readonly type: string;
  readonly attributes: MangaAttributesDto;
  readonly relationships: readonly RelationshipDto[];
}

export interface MangaDto {
  readonly result: string;
  readonly data: MangaDataDto;
}

export interface MangaListDto {
  readonly limit: number;
  readonly offset: number;
  readonly total: number;
  readonly result: string;
  readonly data: readonly MangaDataDto[];
}

export interface ChapterAttributesDto {
  readonly title?: string | null;
  readonly volume?: string | null;
  readonly chapter?: string | null;
  readonly translatedLanguage: string;
  readonly publishAt: string;
  readonly readableAt: string;
  readonly pages: number;
  readonly externalUrl?: string | null;
  readonly isUnavailable?: boolean | null;
}

export interface ChapterDataDto {
  readonly id: string;
  readonly type: string;
  readonly attributes: ChapterAttributesDto;
  readonly relationships: readonly RelationshipDto[];
}

export interface ChapterDto {
  readonly result: string;
  readonly data: ChapterDataDto;
}

export interface ChapterListDto {
  readonly limit: number;
  readonly offset: number;
  readonly total: number;
  readonly result: string;
  readonly data: readonly ChapterDataDto[];
}

export interface AuthorDataDto {
  readonly id: string;
  readonly attributes: {
    readonly name: string;
    readonly biography: LocalizedMap | readonly unknown[];
  };
}

export interface AuthorDto {
  readonly result: string;
  readonly data: AuthorDataDto;
}

export interface AuthorListDto {
  readonly result: string;
  readonly data: readonly AuthorDataDto[];
  readonly limit: number;
  readonly offset: number;
  readonly total: number;
}

export interface GroupDataDto {
  readonly id: string;
  readonly attributes: {
    readonly name: string;
    readonly description?: string | null;
  };
}

export interface GroupListDto {
  readonly limit: number;
  readonly offset: number;
  readonly total: number;
  readonly result: string;
  readonly data: readonly GroupDataDto[];
}

export interface AggregateChapterDto {
  readonly chapter: string;
  readonly id: string;
  readonly others: readonly string[];
  readonly count: string;
}

export interface AggregateVolumeDto {
  readonly volume: string;
  readonly count: string;
  readonly chapters: Record<string, AggregateChapterDto>;
}

export interface AggregateDto {
  readonly result: string;
  readonly volumes: Record<string, AggregateVolumeDto> | readonly unknown[];
}

export interface StatisticResponseDto {
  readonly result: string;
  readonly statistics: Record<
    string,
    {
      readonly rating?: {
        readonly average?: number | null;
        readonly bayesian?: number | null;
      };
      readonly follows?: number;
      readonly comments?: {
        readonly threadId?: number;
        readonly repliesCount?: number;
      } | null;
    }
  >;
}

export interface SeasonalListDto {
  readonly title?: string;
  readonly season?: string;
  readonly mangaIds?: readonly string[];
}
