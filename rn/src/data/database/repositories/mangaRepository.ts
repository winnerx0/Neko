import { err, ok, type Result } from 'neverthrow';

import { createAppError, type AppError } from '../../../core/result';
import {
  followStatusFromInt,
  type FollowStatusValue,
} from '../../../domain/models/enums';
import type { SqlExecutor } from '../client';

export interface MangaRecord {
  readonly id: number;
  readonly source: number;
  readonly url: string;
  readonly title: string;
  readonly artist: string | null;
  readonly author: string | null;
  readonly description: string | null;
  readonly genre: string | null;
  readonly status: number;
  readonly thumbnailUrl: string | null;
  readonly favorite: boolean;
  readonly lastUpdate: number | null;
  readonly nextUpdate: number | null;
  readonly dateAdded: number | null;
  readonly initialized: boolean;
  readonly viewerFlags: number;
  readonly chapterFlags: number;
  readonly langFlag: string | null;
  readonly followStatus: FollowStatusValue;
  readonly userCover: string | null;
  readonly userTitle: string | null;
  readonly dynamicCover: string | null;
}

export interface UpsertMangaInput {
  readonly source: number;
  readonly url: string;
  readonly title: string;
  readonly artist?: string | null;
  readonly author?: string | null;
  readonly description?: string | null;
  readonly genre?: string | null;
  readonly status?: number;
  readonly thumbnailUrl?: string | null;
  readonly favorite?: boolean;
  readonly dateAdded?: number | null;
  readonly initialized?: boolean;
  readonly viewerFlags?: number;
  readonly chapterFlags?: number;
  readonly followStatus?: FollowStatusValue;
}

interface RawMangaRow {
  id: number;
  source: number;
  url: string;
  title: string;
  artist: string | null;
  author: string | null;
  description: string | null;
  genre: string | null;
  status: number;
  thumbnail_url: string | null;
  favorite: number;
  last_update: number | null;
  next_update: number | null;
  date_added: number | null;
  initialized: number;
  viewer: number;
  chapter_flags: number;
  lang_flag: string | null;
  follow_status: number;
  user_cover: string | null;
  user_title: string | null;
  dynamic_cover: string | null;
}

function mapMangaRow(row: RawMangaRow): MangaRecord {
  return {
    id: row.id,
    source: row.source,
    url: row.url,
    title: row.title,
    artist: row.artist,
    author: row.author,
    description: row.description,
    genre: row.genre,
    status: row.status,
    thumbnailUrl: row.thumbnail_url,
    favorite: row.favorite !== 0,
    lastUpdate: row.last_update,
    nextUpdate: row.next_update,
    dateAdded: row.date_added,
    initialized: row.initialized !== 0,
    viewerFlags: row.viewer,
    chapterFlags: row.chapter_flags,
    langFlag: row.lang_flag,
    followStatus: followStatusFromInt(row.follow_status),
    userCover: row.user_cover,
    userTitle: row.user_title,
    dynamicCover: row.dynamic_cover,
  };
}

export interface MangaRepository {
  getById(id: number): Promise<Result<MangaRecord | null, AppError>>;
  getByUrl(url: string): Promise<Result<MangaRecord | null, AppError>>;
  getFavorites(): Promise<Result<readonly MangaRecord[], AppError>>;
  insert(input: UpsertMangaInput): Promise<Result<number, AppError>>;
  setFavorite(
    id: number,
    favorite: boolean,
    dateAdded?: number,
  ): Promise<Result<void, AppError>>;
  deleteById(id: number): Promise<Result<void, AppError>>;
}

export function createMangaRepository(db: SqlExecutor): MangaRepository {
  return {
    async getById(id) {
      try {
        const res = await db.execute<RawMangaRow>(
          'SELECT * FROM manga WHERE id = ? LIMIT 1',
          [id],
        );
        return ok(res.rows[0] ? mapMangaRow(res.rows[0]) : null);
      } catch (cause) {
        return err(
          createAppError('database', `Failed to read manga ${id}`, { cause }),
        );
      }
    },

    async getByUrl(url) {
      try {
        const res = await db.execute<RawMangaRow>(
          'SELECT * FROM manga WHERE url = ? LIMIT 1',
          [url],
        );
        return ok(res.rows[0] ? mapMangaRow(res.rows[0]) : null);
      } catch (cause) {
        return err(
          createAppError('database', `Failed to read manga by url ${url}`, {
            cause,
          }),
        );
      }
    },

    async getFavorites() {
      try {
        const res = await db.execute<RawMangaRow>(
          'SELECT * FROM manga WHERE favorite = 1 ORDER BY title ASC',
        );
        return ok(res.rows.map(mapMangaRow));
      } catch (cause) {
        return err(
          createAppError('database', 'Failed to list favorite manga', {
            cause,
          }),
        );
      }
    },

    async insert(input) {
      try {
        const res = await db.execute(
          `INSERT INTO manga (
            source, url, title, artist, author, description, genre, status,
            thumbnail_url, favorite, date_added, initialized, viewer,
            chapter_flags, follow_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            input.source,
            input.url,
            input.title,
            input.artist ?? null,
            input.author ?? null,
            input.description ?? null,
            input.genre ?? null,
            input.status ?? 0,
            input.thumbnailUrl ?? null,
            input.favorite ? 1 : 0,
            input.dateAdded ?? null,
            input.initialized ? 1 : 0,
            input.viewerFlags ?? -1,
            input.chapterFlags ?? 0,
            input.followStatus ?? 0,
          ],
        );
        return ok(res.insertId ?? 0);
      } catch (cause) {
        return err(
          createAppError('database', `Failed to insert manga ${input.title}`, {
            cause,
          }),
        );
      }
    },

    async setFavorite(id, favorite, dateAdded) {
      try {
        await db.execute(
          'UPDATE manga SET favorite = ?, date_added = COALESCE(?, date_added) WHERE id = ?',
          [favorite ? 1 : 0, dateAdded ?? null, id],
        );
        return ok(undefined);
      } catch (cause) {
        return err(
          createAppError('database', `Failed to update favorite for ${id}`, {
            cause,
          }),
        );
      }
    },

    async deleteById(id) {
      try {
        await db.execute('DELETE FROM manga WHERE id = ?', [id]);
        return ok(undefined);
      } catch (cause) {
        return err(
          createAppError('database', `Failed to delete manga ${id}`, { cause }),
        );
      }
    },
  };
}
