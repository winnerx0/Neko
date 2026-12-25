import { create } from 'zustand';

import {
  buildAtHomePageUrls,
  type AtHomeClient,
} from '../data/network/mangadex/atHomeClient';
import { resolveTapAction, type NavigationRegion } from './navigation';
import { computePreloadWindow } from './preloadPolicy';
import {
  DEFAULT_READER_SETTINGS,
  type ReaderSettings,
  type ReaderUiItem,
} from './types';

export interface ReaderState {
  readonly chapterId: string | null;
  readonly items: readonly ReaderUiItem[];
  readonly currentIndex: number;
  readonly preloadUrls: readonly string[];
  readonly showOverlay: boolean;
  readonly settings: ReaderSettings;
  readonly isLoading: boolean;
  readonly error: string | null;
  loadChapter(
    client: AtHomeClient,
    chapterId: string,
    title?: string,
    forcePort443?: boolean,
  ): Promise<void>;
  setCurrentIndex(index: number): void;
  nextPage(): void;
  prevPage(): void;
  toggleOverlay(): void;
  updateSettings(patch: Partial<ReaderSettings>): void;
  handleTap(normalizedX: number, normalizedY: number): NavigationRegion;
  reset(): void;
}

function computePreload(
  index: number,
  items: readonly ReaderUiItem[],
  settings: ReaderSettings,
): readonly string[] {
  return computePreloadWindow(index, items, settings.preloadPages, {
    isWebtoon: settings.mode === 'webtoon',
    isRtl: settings.mode === 'rtl',
  }).urls;
}

export function createReaderStore(
  initialSettings: Partial<ReaderSettings> = {},
) {
  const defaultSettings: ReaderSettings = {
    ...DEFAULT_READER_SETTINGS,
    ...initialSettings,
  };

  return create<ReaderState>((set, get) => ({
    chapterId: null,
    items: [],
    currentIndex: 0,
    preloadUrls: [],
    showOverlay: false,
    settings: defaultSettings,
    isLoading: false,
    error: null,

    async loadChapter(
      client,
      chapterId,
      title = 'End of Chapter',
      forcePort443 = false,
    ) {
      set({
        chapterId,
        isLoading: true,
        error: null,
        items: [],
        currentIndex: 0,
        preloadUrls: [],
      });

      const res = await client.getAtHomeServer(chapterId, forcePort443);
      if (res.isErr()) {
        set({ isLoading: false, error: res.error.message });
        return;
      }

      const settings = get().settings;
      const urls = buildAtHomePageUrls(res.value, settings.dataSaver);
      const items: ReaderUiItem[] = urls.map((imageUrl, index) => ({
        type: 'page',
        key: `${chapterId}:${index}`,
        chapterId,
        page: { index, chapterId, imageUrl },
      }));

      if (items.length > 0) {
        items.push({
          type: 'transition',
          key: `${chapterId}:end`,
          fromChapterId: chapterId,
          toChapterId: null,
          label: `Finished: ${title}`,
        });
      }

      set({
        isLoading: false,
        error: null,
        items,
        currentIndex: 0,
        preloadUrls: computePreload(0, items, settings),
      });
    },

    setCurrentIndex(index) {
      const { items, settings } = get();
      if (items.length === 0) {
        return;
      }
      const clamped = Math.max(0, Math.min(index, items.length - 1));
      set({
        currentIndex: clamped,
        preloadUrls: computePreload(clamped, items, settings),
      });
    },

    nextPage() {
      const { currentIndex, items } = get();
      if (currentIndex < items.length - 1) {
        get().setCurrentIndex(currentIndex + 1);
      }
    },

    prevPage() {
      const { currentIndex } = get();
      if (currentIndex > 0) {
        get().setCurrentIndex(currentIndex - 1);
      }
    },

    toggleOverlay() {
      set({ showOverlay: !get().showOverlay });
    },

    updateSettings(patch) {
      const nextSettings: ReaderSettings = { ...get().settings, ...patch };
      const { currentIndex, items } = get();
      set({
        settings: nextSettings,
        preloadUrls: computePreload(currentIndex, items, nextSettings),
      });
    },

    handleTap(normalizedX, normalizedY) {
      const { settings } = get();
      const action = resolveTapAction(
        settings.navigationMap,
        normalizedX,
        normalizedY,
        {
          invertMode: settings.invertMode,
          isLtr: settings.mode !== 'rtl',
        },
      );

      if (action === 'NEXT') {
        get().nextPage();
      } else if (action === 'PREV') {
        get().prevPage();
      } else {
        get().toggleOverlay();
      }
      return action;
    },

    reset() {
      set({
        chapterId: null,
        items: [],
        currentIndex: 0,
        preloadUrls: [],
        showOverlay: false,
        isLoading: false,
        error: null,
      });
    },
  }));
}

export const useReaderStore = createReaderStore();
