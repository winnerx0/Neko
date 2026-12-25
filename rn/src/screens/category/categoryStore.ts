import { create } from 'zustand';

import type {
  CategoryRecord,
  CategoryRepository,
} from '../../data/database/repositories/categoryRepository';

export interface CategoryState {
  readonly categories: readonly CategoryRecord[];
  readonly isLoading: boolean;
  readonly error: string | null;
  loadCategories(repo: CategoryRepository): Promise<void>;
  addCategory(repo: CategoryRepository, name: string): Promise<boolean>;
  deleteCategory(repo: CategoryRepository, id: number): Promise<void>;
}

export function createCategoryStore() {
  return create<CategoryState>((set, get) => ({
    categories: [],
    isLoading: false,
    error: null,

    async loadCategories(repo) {
      set({ isLoading: true, error: null });
      const res = await repo.getAll();
      if (res.isErr()) {
        set({ isLoading: false, error: res.error.message });
        return;
      }
      set({ isLoading: false, categories: res.value, error: null });
    },

    async addCategory(repo, name) {
      const trimmed = name.trim();
      if (!trimmed) {
        set({ error: 'Category name cannot be empty' });
        return false;
      }
      const nextOrder = get().categories.length;
      const res = await repo.insert(trimmed, nextOrder);
      if (res.isErr()) {
        set({ error: res.error.message });
        return false;
      }
      await get().loadCategories(repo);
      return true;
    },

    async deleteCategory(repo, id) {
      const res = await repo.deleteById(id);
      if (res.isErr()) {
        set({ error: res.error.message });
        return;
      }
      await get().loadCategories(repo);
    },
  }));
}

export const useCategoryStore = createCategoryStore();
