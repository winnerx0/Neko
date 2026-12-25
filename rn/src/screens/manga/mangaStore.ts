import { create } from 'zustand';

import type { MangaDexClient } from '../../data/network/mangadex/mangaDexClient';
import {
  mapChapterDtoToSummary,
  mapMangaDtoToSummary,
  type ChapterSummary,
  type MangaSummary,
} from '../../data/network/mangadex/mappers';

export interface MangaDetailState {
  readonly manga: MangaSummary | null;
  readonly chapters: readonly ChapterSummary[];
  readonly readChapterIds: readonly string[];
  readonly isFavorite: boolean;
  readonly isLoading: boolean;
  readonly error: string | null;
  loadManga(
    client: MangaDexClient,
    mangaId: string,
    languages?: readonly string[],
  ): Promise<void>;
  toggleFavorite(): void;
  toggleChapterRead(chapterId: string): void;
}

export function createMangaDetailStore() {
  return create<MangaDetailState>((set, get) => ({
    manga: null,
    chapters: [],
    readChapterIds: [],
    isFavorite: false,
    isLoading: false,
    error: null,

    async loadManga(client, mangaId, languages = ['en']) {
      set({ isLoading: true, error: null });
      const [mangaRes, chaptersRes] = await Promise.all([
        client.viewManga(mangaId),
        client.viewChapters(mangaId, languages, { includeUnavailable: false }),
      ]);

      if (mangaRes.isErr()) {
        set({ isLoading: false, error: mangaRes.error.message });
        return;
      }

      set({
        isLoading: false,
        error: null,
        manga: mapMangaDtoToSummary(mangaRes.value.data, '512'),
        chapters: chaptersRes.isOk()
          ? chaptersRes.value.data.map(mapChapterDtoToSummary)
          : [],
      });
    },

    toggleFavorite: () => set({ isFavorite: !get().isFavorite }),

    toggleChapterRead: chapterId => {
      const current = get().readChapterIds;
      const next = current.includes(chapterId)
        ? current.filter(id => id !== chapterId)
        : [...current, chapterId];
      set({ readChapterIds: next });
    },
  }));
}

export const useMangaDetailStore = createMangaDetailStore();
