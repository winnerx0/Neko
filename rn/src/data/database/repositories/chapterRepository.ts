import { err, ok, type Result } from 'neverthrow';

import { createAppError, type AppError } from '../../../core/result';
import type { SqlExecutor } from '../client';

export interface ChapterRecord {
  readonly id: number;
  readonly mangaId: number;
  readonly url: string;
  readonly name: string;
  readonly chapterTxt: string;
  readonly chapterTitle: string;
  readonly vol: string;
  readonly scanlator: string | null;
  readonly uploader: string | null;
  readonly isUnavailable: boolean;
  readonly read: boolean;
  readonly bookmark: boolean;
  readonly lastPageRead: number;
  readonly pagesLeft: number;
  readonly chapterNumber: number;
  readonly sourceOrder: number;
  readonly smartOrder: number;
  readonly dateFetch: number;
  readonly dateUpload: number;
  readonly mangadexChapterId: string | null;
  readonly language: string | null;
}

interface RawChapterRow {
  id: number;
  manga_id: number;
  url: string;
  name: string;
  chapter_txt: string;
  chapter_title: string;
  vol: string;
  scanlator: string | null;
  uploader: string | null;
  unavailable: number;
  read: number;
  bookmark: number;
  last_page_read: number;
  pages_left: number;
  chapter_number: number;
  source_order: number;
  smart_order: number;
  date_fetch: number;
  date_upload: number;
  mangadex_chapter_id: string | null;
  language: string | null;
}

function mapChapterRow(row: RawChapterRow): ChapterRecord {
  return {
    id: row.id,
    mangaId: row.manga_id,
    url: row.url,
    name: row.name,
    chapterTxt: row.chapter_txt,
    chapterTitle: row.chapter_title,
    vol: row.vol,
    scanlator: row.scanlator,
    uploader: row.uploader,
    isUnavailable: row.unavailable !== 0,
    read: row.read !== 0,
    bookmark: row.bookmark !== 0,
    lastPageRead: row.last_page_read,
    pagesLeft: row.pages_left,
    chapterNumber: row.chapter_number,
    sourceOrder: row.source_order,
    smartOrder: row.smart_order,
    dateFetch: row.date_fetch,
    dateUpload: row.date_upload,
    mangadexChapterId: row.mangadex_chapter_id,
    language: row.language,
  };
}

export interface ChapterRepository {
  getByMangaId(
    mangaId: number,
  ): Promise<Result<readonly ChapterRecord[], AppError>>;
  markRead(
    chapterId: number,
    read: boolean,
    lastPageRead?: number,
    pagesLeft?: number,
  ): Promise<Result<void, AppError>>;
}

export function createChapterRepository(db: SqlExecutor): ChapterRepository {
  return {
    async getByMangaId(mangaId) {
      try {
        const res = await db.execute<RawChapterRow>(
          'SELECT * FROM chapters WHERE manga_id = ? ORDER BY source_order ASC',
          [mangaId],
        );
        return ok(res.rows.map(mapChapterRow));
      } catch (cause) {
        return err(
          createAppError(
            'database',
            `Failed to load chapters for manga ${mangaId}`,
            { cause },
          ),
        );
      }
    },

    async markRead(chapterId, read, lastPageRead = 0, pagesLeft = 0) {
      try {
        await db.execute(
          'UPDATE chapters SET read = ?, last_page_read = ?, pages_left = ? WHERE id = ?',
          [read ? 1 : 0, lastPageRead, pagesLeft, chapterId],
        );
        return ok(undefined);
      } catch (cause) {
        return err(
          createAppError(
            'database',
            `Failed to update chapter ${chapterId} read state`,
            { cause },
          ),
        );
      }
    },
  };
}
