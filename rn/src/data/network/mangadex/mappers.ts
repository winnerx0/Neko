import { MdConstants } from './constants';
import type {
  ChapterDataDto,
  LocalizedMap,
  MangaDataDto,
  RelationshipDto,
} from './dto';

export interface MangaSummary {
  readonly id: string;
  readonly url: string;
  readonly title: string;
  readonly description: string;
  readonly coverUrl: string;
  readonly status: string;
  readonly contentRating: string;
  readonly authors: readonly string[];
  readonly artists: readonly string[];
}

export interface ChapterSummary {
  readonly id: string;
  readonly url: string;
  readonly title: string;
  readonly volume: string;
  readonly chapter: string;
  readonly translatedLanguage: string;
  readonly scanlator: string;
  readonly uploader: string;
  readonly pages: number;
  readonly readableAt: string;
  readonly isUnavailable: boolean;
  readonly externalUrl: string | null;
}

export function pickLocalizedText(
  map: LocalizedMap | readonly unknown[] | null | undefined,
  preferredLangs: readonly string[] = ['en', 'ja-ro', 'ja'],
): string {
  if (!map || Array.isArray(map)) {
    return '';
  }
  const record = map as LocalizedMap;
  for (const lang of preferredLangs) {
    const value = record[lang];
    if (value && value.trim().length > 0) {
      return value.trim();
    }
  }
  for (const value of Object.values(record)) {
    if (value && value.trim().length > 0) {
      return value.trim();
    }
  }
  return '';
}

export function buildCoverUrl(
  mangaId: string,
  relationships: readonly RelationshipDto[],
  size: '256' | '512' | 'full' = '512',
): string {
  const coverRel = relationships.find(
    r => r.type === MdConstants.types.coverArt,
  );
  const fileName = coverRel?.attributes?.fileName;
  if (!fileName) {
    return MdConstants.noCoverUrl;
  }
  const suffix = size === 'full' ? '' : `.${size}.jpg`;
  return `${MdConstants.cdnUrl}/covers/${mangaId}/${fileName}${suffix}`;
}

export function mapMangaDtoToSummary(
  dto: MangaDataDto,
  coverSize: '256' | '512' | 'full' = '512',
): MangaSummary {
  const authors = dto.relationships
    .filter(r => r.type === MdConstants.types.author)
    .map(r => r.attributes?.name?.trim())
    .filter((name): name is string => Boolean(name));

  const artists = dto.relationships
    .filter(r => r.type === MdConstants.types.artist)
    .map(r => r.attributes?.name?.trim())
    .filter((name): name is string => Boolean(name));

  return {
    id: dto.id,
    url: `/title/${dto.id}`,
    title: pickLocalizedText(dto.attributes.title) || 'Untitled',
    description: pickLocalizedText(dto.attributes.description),
    coverUrl: buildCoverUrl(dto.id, dto.relationships, coverSize),
    status: dto.attributes.status ?? 'unknown',
    contentRating:
      dto.attributes.contentRating ?? MdConstants.contentRating.unknown,
    authors,
    artists,
  };
}

export function mapChapterDtoToSummary(dto: ChapterDataDto): ChapterSummary {
  const scanlators = dto.relationships
    .filter(r => r.type === MdConstants.types.scanlator)
    .map(r => r.attributes?.name?.trim())
    .filter((name): name is string => Boolean(name));

  const uploaderRel = dto.relationships.find(
    r => r.type === MdConstants.types.uploader,
  );
  const chapterNum = dto.attributes.chapter ?? '';
  const volNum = dto.attributes.volume ?? '';
  const rawTitle = dto.attributes.title?.trim() ?? '';

  const fallbackLabel = chapterNum
    ? `Ch. ${chapterNum}`
    : volNum
    ? `Vol. ${volNum}`
    : 'Oneshot';
  const title = rawTitle
    ? chapterNum
      ? `Ch. ${chapterNum} - ${rawTitle}`
      : rawTitle
    : fallbackLabel;

  return {
    id: dto.id,
    url: `${MdConstants.chapterSuffix}${dto.id}`,
    title,
    volume: volNum,
    chapter: chapterNum,
    translatedLanguage: dto.attributes.translatedLanguage,
    scanlator: scanlators.join(', ') || 'No Group',
    uploader: uploaderRel?.attributes?.username?.trim() ?? '',
    pages: dto.attributes.pages,
    readableAt: dto.attributes.readableAt,
    isUnavailable: Boolean(dto.attributes.isUnavailable),
    externalUrl: dto.attributes.externalUrl ?? null,
  };
}
