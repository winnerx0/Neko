import { MdConstants } from '../src/data/network/mangadex/constants';
import {
  buildCoverUrl,
  mapChapterDtoToSummary,
  mapMangaDtoToSummary,
  pickLocalizedText,
} from '../src/data/network/mangadex/mappers';

describe('MangaDex DTO mappers', () => {
  test('pickLocalizedText respects preferred language order and handles arrays', () => {
    expect(pickLocalizedText({ ja: 'JP', en: 'EN' })).toBe('EN');
    expect(pickLocalizedText({ fr: 'FR' })).toBe('FR');
    expect(pickLocalizedText([])).toBe('');
    expect(pickLocalizedText(null)).toBe('');
  });

  test('buildCoverUrl returns sized CDN url or fallback', () => {
    expect(
      buildCoverUrl(
        'm-1',
        [{ id: 'c-1', type: 'cover_art', attributes: { fileName: 'abc.png' } }],
        '256',
      ),
    ).toBe(`${MdConstants.cdnUrl}/covers/m-1/abc.png.256.jpg`);

    expect(buildCoverUrl('m-1', [])).toBe(MdConstants.noCoverUrl);
  });

  test('mapMangaDtoToSummary extracts authors, artists, title, and cover', () => {
    const summary = mapMangaDtoToSummary({
      id: 'm-1',
      type: 'manga',
      attributes: {
        title: { en: 'Sample Title' },
        description: { en: 'Desc' },
        originalLanguage: 'ja',
        status: 'ongoing',
        contentRating: 'safe',
        tags: [],
      },
      relationships: [
        { id: 'a-1', type: 'author', attributes: { name: 'Author One' } },
        { id: 'ar-1', type: 'artist', attributes: { name: 'Artist One' } },
        { id: 'c-1', type: 'cover_art', attributes: { fileName: 'cover.jpg' } },
      ],
    });

    expect(summary.title).toBe('Sample Title');
    expect(summary.authors).toEqual(['Author One']);
    expect(summary.artists).toEqual(['Artist One']);
    expect(summary.url).toBe('/title/m-1');
    expect(summary.coverUrl).toContain('cover.jpg.512.jpg');
  });

  test('mapChapterDtoToSummary formats chapter titles and scanlators', () => {
    const summary = mapChapterDtoToSummary({
      id: 'ch-1',
      type: 'chapter',
      attributes: {
        chapter: '12',
        volume: '2',
        title: 'Beginning',
        translatedLanguage: 'en',
        publishAt: '2026-01-01',
        readableAt: '2026-01-01',
        pages: 20,
      },
      relationships: [
        {
          id: 'g-1',
          type: 'scanlation_group',
          attributes: { name: 'ScanGroup' },
        },
        { id: 'u-1', type: 'user', attributes: { username: 'uploader1' } },
      ],
    });

    expect(summary.title).toBe('Ch. 12 - Beginning');
    expect(summary.scanlator).toBe('ScanGroup');
    expect(summary.uploader).toBe('uploader1');
  });
});
