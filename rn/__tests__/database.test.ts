import roomSchema46 from '../../app/schemas/org.nekomanga.data.database.AppDatabase/46.json';
import {
  initializeSchemaV46,
  type QueryResult,
  type SqlExecutor,
  type SqlParam,
} from '../src/data/database/client';
import {
  ROOM_TABLE_NAMES,
  SCHEMA_V46_STATEMENTS,
} from '../src/data/database/migrations';
import { createCategoryRepository } from '../src/data/database/repositories/categoryRepository';
import { createChapterRepository } from '../src/data/database/repositories/chapterRepository';
import { createMangaRepository } from '../src/data/database/repositories/mangaRepository';
import {
  ROOM_IDENTITY_HASH,
  ROOM_SCHEMA_VERSION,
} from '../src/data/database/schema';
import {
  FollowStatus,
  followStatusFromDex,
  followStatusFromInt,
  followStatusToDex,
  mergeKey,
  MergeType,
  mergeTypeFromId,
} from '../src/domain/models/enums';

function createMockExecutor(
  handler?: (
    sql: string,
    params: readonly SqlParam[],
  ) => QueryResult<Record<string, unknown>>,
): {
  executor: SqlExecutor;
  calls: Array<{ sql: string; params: SqlParam[] }>;
} {
  const calls: Array<{ sql: string; params: SqlParam[] }> = [];
  const executor: SqlExecutor = {
    async execute<Row = Record<string, unknown>>(
      sql: string,
      params: readonly SqlParam[] = [],
    ): Promise<QueryResult<Row>> {
      calls.push({ sql, params: [...params] });
      if (handler) {
        return handler(sql, params) as QueryResult<Row>;
      }
      return { rows: [], rowsAffected: 0 };
    },
    close() {},
  };
  return { executor, calls };
}

describe('Room v46 schema parity', () => {
  test('matches exported Room schema version, identity hash, and table names', () => {
    expect(ROOM_SCHEMA_VERSION).toBe(roomSchema46.database.version);
    expect(ROOM_IDENTITY_HASH).toBe(roomSchema46.database.identityHash);

    const exportedTables = roomSchema46.database.entities.map(e => e.tableName);
    expect([...ROOM_TABLE_NAMES]).toEqual(exportedTables);
  });

  test('initializeSchemaV46 executes every DDL statement including master hash', async () => {
    const { executor, calls } = createMockExecutor();
    const result = await initializeSchemaV46(executor);

    expect(result.isOk()).toBe(true);
    expect(calls.length).toBe(SCHEMA_V46_STATEMENTS.length);
    expect(calls[calls.length - 1].sql).toContain(ROOM_IDENTITY_HASH);
  });

  test('mangaRepository maps rows and inserts safely', async () => {
    const { executor, calls } = createMockExecutor(sql => {
      if (sql.startsWith('INSERT INTO manga')) {
        return { rows: [], rowsAffected: 1, insertId: 7 };
      }
      if (sql.startsWith('SELECT * FROM manga WHERE id = ?')) {
        return {
          rows: [
            {
              id: 7,
              source: 1,
              url: '/title/abc',
              title: 'Sample Manga',
              artist: null,
              author: null,
              description: null,
              genre: null,
              status: 1,
              thumbnail_url: null,
              favorite: 1,
              last_update: null,
              next_update: null,
              date_added: 123,
              initialized: 1,
              viewer: -1,
              chapter_flags: 0,
              lang_flag: 'en',
              follow_status: 1,
              user_cover: null,
              user_title: null,
              dynamic_cover: null,
            },
          ],
          rowsAffected: 0,
        };
      }
      return { rows: [], rowsAffected: 0 };
    });

    const repo = createMangaRepository(executor);
    const inserted = await repo.insert({
      source: 1,
      url: '/title/abc',
      title: 'Sample Manga',
      favorite: true,
      followStatus: FollowStatus.READING,
    });
    expect(inserted.isOk() && inserted.value).toBe(7);

    const loaded = await repo.getById(7);
    expect(loaded.isOk()).toBe(true);
    if (loaded.isOk()) {
      expect(loaded.value?.favorite).toBe(true);
      expect(loaded.value?.followStatus).toBe(FollowStatus.READING);
    }

    await repo.setFavorite(7, false, 456);
    expect(calls[calls.length - 1].params).toEqual([0, 456, 7]);
  });

  test('chapterRepository and categoryRepository execute expected queries', async () => {
    const { executor, calls } = createMockExecutor(sql => {
      if (sql.startsWith('INSERT INTO categories')) {
        return { rows: [], rowsAffected: 1, insertId: 3 };
      }
      return { rows: [], rowsAffected: 0 };
    });

    const chapterRepo = createChapterRepository(executor);
    await chapterRepo.markRead(10, true, 12, 0);
    expect(calls[0].params).toEqual([1, 12, 0, 10]);

    const categoryRepo = createCategoryRepository(executor);
    const created = await categoryRepo.insert('Reading', 0);
    expect(created.isOk() && created.value).toBe(3);
  });

  test('domain enums preserve shipped IDs and multi-merge keys', () => {
    expect(followStatusFromDex('plan_to_read')).toBe(FollowStatus.PLAN_TO_READ);
    expect(followStatusFromInt(99)).toBe(FollowStatus.UNFOLLOWED);
    expect(followStatusToDex(FollowStatus.RE_READING)).toBe('re_reading');

    expect(mergeTypeFromId(10)).toBe(MergeType.Comix);
    expect(mergeTypeFromId(4)).toBe(MergeType.Invalid);
    expect(mergeKey(MergeType.Komga, '/a')).not.toBe(
      mergeKey(MergeType.Komga, '/b'),
    );
    expect(mergeKey(MergeType.Comix, '/a')).toBe(
      mergeKey(MergeType.Comix, '/b'),
    );
  });
});
