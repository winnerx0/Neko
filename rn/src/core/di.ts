import { ok } from 'neverthrow';

import { createLogger, type Logger } from './logger';
import type {
  CategoryRecord,
  CategoryRepository,
} from '../data/database/repositories/categoryRepository';
import type {
  MangaRecord,
  MangaRepository,
} from '../data/database/repositories/mangaRepository';
import {
  createAtHomeClient,
  type AtHomeClient,
} from '../data/network/mangadex/atHomeClient';
import {
  createMangaDexClient,
  type MangaDexClient,
} from '../data/network/mangadex/mangaDexClient';
import {
  createMemoryKeyValueStore,
  createMemorySecureStore,
  createPreferencesHelper,
  type KeyValueStore,
  type PreferencesHelper,
  type SecureStore,
} from '../data/preferences/store';

/**
 * Typed service container replacing Injekt.
 * Pass explicit overrides in production bootstrap and unit tests.
 */
export interface ServiceContainer {
  readonly logger: Logger;
  readonly keyValueStore: KeyValueStore;
  readonly preferences: PreferencesHelper;
  readonly secureStore: SecureStore;
  readonly mangaDexClient: MangaDexClient;
  readonly atHomeClient: AtHomeClient;
  readonly mangaRepository: MangaRepository;
  readonly categoryRepository: CategoryRepository;
}

export function createMemoryMangaRepository(): MangaRepository {
  let nextId = 1;
  const rows = new Map<number, MangaRecord>();

  return {
    getById: async id => ok(rows.get(id) ?? null),
    getByUrl: async url => {
      for (const row of rows.values()) {
        if (row.url === url) {
          return ok(row);
        }
      }
      return ok(null);
    },
    getFavorites: async () =>
      ok([...rows.values()].filter(row => row.favorite)),
    insert: async input => {
      const id = nextId++;
      rows.set(id, {
        id,
        source: input.source,
        url: input.url,
        title: input.title,
        artist: input.artist ?? null,
        author: input.author ?? null,
        description: input.description ?? null,
        genre: input.genre ?? null,
        status: input.status ?? 0,
        thumbnailUrl: input.thumbnailUrl ?? null,
        favorite: Boolean(input.favorite),
        lastUpdate: null,
        nextUpdate: null,
        dateAdded: input.dateAdded ?? null,
        initialized: Boolean(input.initialized),
        viewerFlags: input.viewerFlags ?? -1,
        chapterFlags: input.chapterFlags ?? 0,
        langFlag: null,
        followStatus: input.followStatus ?? 0,
        userCover: null,
        userTitle: null,
        dynamicCover: null,
      });
      return ok(id);
    },
    setFavorite: async (id, favorite, dateAdded) => {
      const existing = rows.get(id);
      if (existing) {
        rows.set(id, {
          ...existing,
          favorite,
          dateAdded: dateAdded ?? existing.dateAdded,
        });
      }
      return ok(undefined);
    },
    deleteById: async id => {
      rows.delete(id);
      return ok(undefined);
    },
  };
}

export function createMemoryCategoryRepository(): CategoryRepository {
  let nextId = 1;
  const rows = new Map<number, CategoryRecord>();

  return {
    getAll: async () =>
      ok([...rows.values()].sort((a, b) => a.order - b.order)),
    insert: async (name, order, flags = 0) => {
      const id = nextId++;
      rows.set(id, { id, name, order, flags, mangaOrder: '' });
      return ok(id);
    },
    deleteById: async id => {
      rows.delete(id);
      return ok(undefined);
    },
  };
}

export function createServiceContainer(
  overrides: Partial<ServiceContainer> = {},
): ServiceContainer {
  const keyValueStore = overrides.keyValueStore ?? createMemoryKeyValueStore();
  return {
    logger: overrides.logger ?? createLogger(),
    keyValueStore,
    preferences:
      overrides.preferences ?? createPreferencesHelper(keyValueStore),
    secureStore: overrides.secureStore ?? createMemorySecureStore(),
    mangaDexClient: overrides.mangaDexClient ?? createMangaDexClient(),
    atHomeClient: overrides.atHomeClient ?? createAtHomeClient(),
    mangaRepository: overrides.mangaRepository ?? createMemoryMangaRepository(),
    categoryRepository:
      overrides.categoryRepository ?? createMemoryCategoryRepository(),
  };
}
