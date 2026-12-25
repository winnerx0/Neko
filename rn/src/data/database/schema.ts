import {
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';

/**
 * Drizzle SQLite schema mirroring Room AppDatabase v46.
 * Source of truth: app/schemas/org.nekomanga.data.database.AppDatabase/46.json
 */
export const ROOM_SCHEMA_VERSION = 46;
export const ROOM_IDENTITY_HASH = 'f2039b81533e1703050c0d042f6e4ac0';

export const manga = sqliteTable(
  'manga',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    source: integer('source').notNull(),
    url: text('url').notNull(),
    artist: text('artist'),
    author: text('author'),
    description: text('description'),
    genre: text('genre'),
    title: text('title').notNull(),
    status: integer('status').notNull(),
    thumbnailUrl: text('thumbnail_url'),
    favorite: integer('favorite', { mode: 'boolean' }).notNull(),
    lastUpdate: integer('last_update'),
    nextUpdate: integer('next_update'),
    dateAdded: integer('date_added'),
    initialized: integer('initialized', { mode: 'boolean' }).notNull(),
    viewerFlags: integer('viewer').notNull(),
    chapterFlags: integer('chapter_flags').notNull(),
    langFlag: text('lang_flag'),
    followStatus: integer('follow_status').notNull(),
    anilistId: text('anilist_id'),
    kitsuId: text('kitsu_id'),
    myAnimeListId: text('my_anime_list_id'),
    mangaUpdatesId: text('manga_updates_id'),
    animePlanetId: text('anime_planet_id'),
    otherUrls: text('other_urls'),
    filteredScanlators: text('scanlator_filter_flag'),
    missingChapters: text('missing_chapters'),
    rating: text('rating'),
    users: text('users'),
    threadId: text('thread_id'),
    repliesCount: text('replies_count'),
    mergeMangaUrl: text('merge_manga_url'),
    lastVolumeNumber: integer('manga_last_volume'),
    lastChapterNumber: integer('manga_last_chapter'),
    mergeMangaImageUrl: text('merge_manga_image_url'),
    altTitles: text('alt_titles'),
    userCover: text('user_cover'),
    userTitle: text('user_title'),
    filteredLanguage: text('language_filter_flag'),
    dynamicCover: text('dynamic_cover'),
  },
  table => [
    index('index_manga_favorite').on(table.favorite),
    index('index_manga_url').on(table.url),
  ],
);

export const chapters = sqliteTable(
  'chapters',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    mangaId: integer('manga_id')
      .notNull()
      .references(() => manga.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    name: text('name').notNull(),
    chapterTxt: text('chapter_txt').notNull(),
    chapterTitle: text('chapter_title').notNull(),
    vol: text('vol').notNull(),
    scanlator: text('scanlator'),
    uploader: text('uploader'),
    isUnavailable: integer('unavailable', { mode: 'boolean' }).notNull(),
    read: integer('read', { mode: 'boolean' }).notNull(),
    bookmark: integer('bookmark', { mode: 'boolean' }).notNull(),
    lastPageRead: integer('last_page_read').notNull(),
    pagesLeft: integer('pages_left').notNull(),
    chapterNumber: real('chapter_number').notNull(),
    sourceOrder: integer('source_order').notNull(),
    smartOrder: integer('smart_order').notNull(),
    dateFetch: integer('date_fetch').notNull(),
    dateUpload: integer('date_upload').notNull(),
    mangadexChapterId: text('mangadex_chapter_id'),
    language: text('language'),
  },
  table => [
    index('index_chapters_manga_id').on(table.mangaId),
    index('index_chapters_manga_id_read').on(table.mangaId, table.read),
  ],
);

export const artwork = sqliteTable(
  'artwork',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    mangaId: integer('manga_id')
      .notNull()
      .references(() => manga.id, { onDelete: 'cascade' }),
    fileName: text('file_name').notNull(),
    volume: text('volume').notNull(),
    locale: text('locale').notNull(),
    description: text('description').notNull(),
  },
  table => [index('index_artwork_manga_id').on(table.mangaId)],
);

export const browseFilter = sqliteTable('browse_filter', {
  id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
  name: text('name').notNull(),
  filters: text('filters').notNull(),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull(),
});

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
  name: text('name').notNull(),
  order: integer('sort').notNull(),
  flags: integer('flags').notNull(),
  mangaOrder: text('manga_order').notNull(),
});

export const mangaCategories = sqliteTable(
  'manga_categories',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    mangaId: integer('manga_id')
      .notNull()
      .references(() => manga.id, { onDelete: 'cascade' }),
    categoryId: integer('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
  },
  table => [
    index('index_manga_categories_manga_id').on(table.mangaId),
    index('index_manga_categories_category_id').on(table.categoryId),
  ],
);

export const history = sqliteTable(
  'history',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    chapterId: integer('chapter_id')
      .notNull()
      .references(() => chapters.id, { onDelete: 'cascade' }),
    lastRead: integer('last_read').notNull(),
    timeRead: integer('time_read').notNull(),
  },
  table => [uniqueIndex('index_history_chapter_id').on(table.chapterId)],
);

export const track = sqliteTable(
  'track',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    mangaId: integer('manga_id')
      .notNull()
      .references(() => manga.id, { onDelete: 'cascade' }),
    trackServiceId: integer('track_service_id').notNull(),
    mediaId: integer('media_id').notNull(),
    libraryId: integer('library_id'),
    title: text('title').notNull(),
    lastChapterRead: real('last_chapter_read').notNull(),
    totalChapters: integer('total_chapters').notNull(),
    status: integer('status').notNull(),
    score: real('score').notNull(),
    trackingUrl: text('tracking_url').notNull(),
    startedReadingDate: integer('start_date').notNull(),
    finishedReadingDate: integer('finish_date').notNull(),
  },
  table => [
    index('index_track_manga_id').on(table.mangaId),
    uniqueIndex('index_track_manga_id_track_service_id').on(
      table.mangaId,
      table.trackServiceId,
    ),
  ],
);

export const mangaAggregate = sqliteTable('manga_aggregate', {
  mangaId: integer('manga_id')
    .primaryKey()
    .notNull()
    .references(() => manga.id, { onDelete: 'cascade' }),
  volumes: text('volumes').notNull(),
});

export const scanlatorGroup = sqliteTable(
  'scanlator_group',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    name: text('name').notNull(),
    uuid: text('uuid').notNull(),
    description: text('description'),
  },
  table => [uniqueIndex('index_scanlator_group_uuid').on(table.uuid)],
);

export const mangaSimilar = sqliteTable(
  'manga_similar',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    mangaId: text('manga_id').notNull(),
    data: text('matched_ids').notNull(),
  },
  table => [index('index_manga_similar_manga_id').on(table.mangaId)],
);

export const uploader = sqliteTable(
  'uploader',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    username: text('username').notNull(),
    uuid: text('uuid').notNull(),
  },
  table => [uniqueIndex('index_uploader_uuid').on(table.uuid)],
);

export const mergeManga = sqliteTable(
  'merge_manga',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    mangaId: integer('manga_id')
      .notNull()
      .references(() => manga.id, { onDelete: 'cascade' }),
    coverUrl: text('cover_url').notNull(),
    title: text('title').notNull(),
    url: text('url').notNull(),
    mergeType: integer('merge_type').notNull(),
  },
  table => [index('index_merge_manga_manga_id').on(table.mangaId)],
);

export const dbSchema = {
  manga,
  chapters,
  artwork,
  browseFilter,
  categories,
  mangaCategories,
  history,
  track,
  mangaAggregate,
  scanlatorGroup,
  mangaSimilar,
  uploader,
  mergeManga,
};

export type MangaRow = typeof manga.$inferSelect;
export type NewMangaRow = typeof manga.$inferInsert;
export type ChapterRow = typeof chapters.$inferSelect;
export type NewChapterRow = typeof chapters.$inferInsert;
export type CategoryRow = typeof categories.$inferSelect;
export type NewCategoryRow = typeof categories.$inferInsert;
