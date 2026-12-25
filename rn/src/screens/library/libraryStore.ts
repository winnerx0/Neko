import { create } from 'zustand';

import type {
  CategoryRecord,
  CategoryRepository,
} from '../../data/database/repositories/categoryRepository';
import type {
  MangaRecord,
  MangaRepository,
} from '../../data/database/repositories/mangaRepository';

export type LibrarySortMode = 'title' | 'recent';

export interface LibraryState {
  readonly items: readonly MangaRecord[];
  readonly categories: readonly CategoryRecord[];
  readonly selectedCategoryId: number | null;
  readonly searchQuery: string;
  readonly sortMode: LibrarySortMode;
  readonly isLoading: boolean;
  readonly error: string | null;
  setSearchQuery(query: string): void;
  setSelectedCategoryId(categoryId: number | null): void;
  setSortMode(mode: LibrarySortMode): void;
  loadLibrary(
    mangaRepo: MangaRepository,
    categoryRepo: CategoryRepository,
  ): Promise<void>;
}

export function filterAndSortLibrary(
  items: readonly MangaRecord[],
  searchQuery: string,
  sortMode: LibrarySortMode,
): readonly MangaRecord[] {
  const normalized = searchQuery.trim().toLowerCase();
  const filtered = normalized
    ? items.filter(item => {
        const display = (item.userTitle || item.title).toLowerCase();
        return display.includes(normalized);
      })
    : [...items];

  return filtered.sort((a, b) => {
    if (sortMode === 'recent') {
      return (b.dateAdded ?? 0) - (a.dateAdded ?? 0);
    }
    return (a.userTitle || a.title).localeCompare(b.userTitle || b.title);
  });
}

export function createLibraryStore() {
  return create<LibraryState>(set => ({
    items: [],
    categories: [],
    selectedCategoryId: null,
    searchQuery: '',
    sortMode: 'title',
    isLoading: false,
    error: null,

    setSearchQuery: searchQuery => set({ searchQuery }),
    setSelectedCategoryId: selectedCategoryId => set({ selectedCategoryId }),
    setSortMode: sortMode => set({ sortMode }),

    async loadLibrary(mangaRepo, categoryRepo) {
      set({ isLoading: true, error: null });
      const [favoritesRes, categoriesRes] = await Promise.all([
        mangaRepo.getFavorites(),
        categoryRepo.getAll(),
      ]);

      if (favoritesRes.isErr()) {
        set({ isLoading: false, error: favoritesRes.error.message });
        return;
      }

      set({
        isLoading: false,
        error: null,
        items: favoritesRes.value,
        categories: categoriesRes.isOk() ? categoriesRes.value : [],
      });
    },
  }));
}

export const useLibraryStore = createLibraryStore();
